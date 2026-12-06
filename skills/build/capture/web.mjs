#!/usr/bin/env node
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const USAGE = `Usage:
  node web.mjs shot <url> <out.png> [--size 1280x800] [--scale 2] [--wait 1500] [--eval "<js>"] [--eval-wait 800]
  node web.mjs record <flow.json> <out.mp4>`;

const STEPS = ["wait", "click", "type", "eval", "waitFor"];
const DEFAULT_SIZE = "1280x800";

export function parseSize(text) {
	const match = /^(\d+)x(\d+)$/.exec(text ?? "");
	if (!match || Number(match[1]) < 1 || Number(match[2]) < 1) {
		throw new Error(`Bad size "${text}": expected WIDTHxHEIGHT, such as 1280x800`);
	}
	return { width: Number(match[1]), height: Number(match[2]) };
}

function number(name, text, fallback, min) {
	if (text === undefined) return fallback;
	const value = Number(text);
	if (!Number.isFinite(value) || value < min) {
		throw new Error(`Bad --${name} "${text}": expected a number of at least ${min}`);
	}
	return value;
}

function checkUrl(url, label) {
	let protocol;
	try {
		({ protocol } = new URL(url));
	} catch {}
	if (!["http:", "https:", "file:"].includes(protocol)) {
		throw new Error(`Bad ${label} "${url}": it must start with http://, https:// or file://`);
	}
}

export function parseShotArgs(argv) {
	const { values, positionals } = parseArgs({
		args: argv,
		allowPositionals: true,
		options: {
			size: { type: "string" },
			scale: { type: "string" },
			wait: { type: "string" },
			eval: { type: "string" },
			"eval-wait": { type: "string" },
		},
	});
	if (positionals.length !== 2) throw new Error("shot takes a url and an output file");
	const [url, out] = positionals;
	checkUrl(url, "url");
	return {
		url,
		out,
		size: parseSize(values.size ?? DEFAULT_SIZE),
		scale: number("scale", values.scale, 2, 0.1),
		wait: number("wait", values.wait, 1500, 0),
		eval: values.eval,
		evalWait: number("eval-wait", values["eval-wait"], 800, 0),
	};
}

export function validateFlow(flow) {
	if (typeof flow?.url !== "string") throw new Error('Flow needs a "url" string');
	checkUrl(flow.url, "flow url");
	if (!Array.isArray(flow.steps) || flow.steps.length === 0) {
		throw new Error('Flow needs a non-empty "steps" array');
	}
	flow.steps.forEach((step, i) => {
		const keys = Object.keys(step ?? {});
		const where = `Step ${i + 1}`;
		if (keys.length !== 1) throw new Error(`${where} needs exactly one key of ${STEPS.join(", ")}`);
		const [key] = keys;
		const value = step[key];
		if (!STEPS.includes(key)) throw new Error(`${where}: unknown step "${key}" (use ${STEPS.join(", ")})`);
		const ok = {
			wait: typeof value === "number" && value >= 0,
			click: typeof value === "string" && value !== "",
			type: Array.isArray(value) && value.length === 2 && value.every((v) => typeof v === "string"),
			eval: typeof value === "string" && value !== "",
			waitFor: typeof value === "string" && value !== "",
		}[key];
		if (!ok) throw new Error(`${where}: bad value for "${key}"`);
	});
	return { url: flow.url, size: parseSize(flow.size ?? DEFAULT_SIZE), steps: flow.steps };
}

export function concatList(frames, endTs) {
	if (frames.length === 0) throw new Error("No frame was captured");
	const quote = (file) => `file '${file.replaceAll("'", "'\\''")}'`;
	const lines = ["ffconcat version 1.0"];
	frames.forEach((frame, i) => {
		const next = i + 1 < frames.length ? frames[i + 1].ts : endTs;
		lines.push(quote(frame.file), `duration ${Math.max(next - frame.ts, 0.001).toFixed(3)}`);
	});
	lines.push(quote(frames.at(-1).file));
	return `${lines.join("\n")}\n`;
}

function onPath(name) {
	for (const dir of (process.env.PATH ?? "").split(path.delimiter)) {
		const file = path.join(dir, name);
		if (dir && fs.existsSync(file)) return file;
	}
}

function findChrome() {
	if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
	const apps = [
		"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
		"/Applications/Chromium.app/Contents/MacOS/Chromium",
	];
	return (
		apps.find((file) => fs.existsSync(file)) ??
		["google-chrome", "chromium", "chromium-browser"].map(onPath).find(Boolean)
	);
}

async function launchChrome() {
	const chrome = findChrome();
	if (!chrome) throw new Error("Chrome not found: install Chrome or Chromium, or set CHROME_PATH");
	const dir = fs.mkdtempSync(path.join(os.tmpdir(), "capture-web-"));
	const proc = spawn(
		chrome,
		[
			"--headless=new",
			"--remote-debugging-port=0",
			`--user-data-dir=${dir}`,
			"--hide-scrollbars",
			"--no-first-run",
			"--no-default-browser-check",
			...(process.getuid?.() === 0 ? ["--no-sandbox"] : []),
			"about:blank",
		],
		{ stdio: "ignore" },
	);
	const dispose = () => {
		proc.kill("SIGKILL");
		fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
	};
	process.on("exit", dispose);
	for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => process.exit(130));
	const close = async () => {
		if (proc.exitCode === null) {
			const exited = new Promise((resolve) => proc.once("exit", resolve));
			proc.kill();
			await exited;
		}
		dispose();
	};
	try {
		const portFile = path.join(dir, "DevToolsActivePort");
		for (let i = 0; i < 100 && !fs.existsSync(portFile); i++) {
			if (proc.exitCode !== null) throw new Error(`Chrome exited with code ${proc.exitCode}`);
			await sleep(100);
		}
		if (!fs.existsSync(portFile)) throw new Error("Chrome did not open its DevTools port in 10 s");
		const port = fs.readFileSync(portFile, "utf8").split("\n")[0];
		const targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
		const page = targets.find((target) => target.type === "page");
		return { dir, wsUrl: page.webSocketDebuggerUrl, close };
	} catch (error) {
		await close();
		throw error;
	}
}

async function connect(wsUrl) {
	const ws = new WebSocket(wsUrl);
	await new Promise((resolve, reject) => {
		ws.onopen = resolve;
		ws.onerror = () => reject(new Error("Cannot connect to Chrome DevTools"));
	});
	let id = 0;
	const pending = new Map();
	const listeners = new Map();
	ws.onmessage = ({ data }) => {
		const message = JSON.parse(data);
		if (message.id) {
			const call = pending.get(message.id);
			pending.delete(message.id);
			if (message.error) call.reject(new Error(`${call.method}: ${message.error.message}`));
			else call.resolve(message.result);
		} else {
			for (const listener of listeners.get(message.method) ?? []) listener(message.params);
		}
	};
	return {
		send: (method, params = {}) =>
			new Promise((resolve, reject) => {
				pending.set(++id, { method, resolve, reject });
				ws.send(JSON.stringify({ id, method, params }));
			}),
		on: (method, listener) => listeners.set(method, [...(listeners.get(method) ?? []), listener]),
		waitFor: (method, timeout) =>
			new Promise((resolve) => {
				const timer = setTimeout(resolve, timeout);
				listeners.set(method, [
					...(listeners.get(method) ?? []),
					() => {
						clearTimeout(timer);
						resolve();
					},
				]);
			}),
	};
}

async function open(url, { width, height }, scale) {
	const chrome = await launchChrome();
	try {
		const cdp = await connect(chrome.wsUrl);
		await cdp.send("Page.enable");
		await cdp.send("Emulation.setDeviceMetricsOverride", {
			width,
			height,
			deviceScaleFactor: scale,
			mobile: width < 768,
		});
		const loaded = cdp.waitFor("Page.loadEventFired", 30000);
		await cdp.send("Page.navigate", { url });
		await loaded;
		return { cdp, chrome };
	} catch (error) {
		await chrome.close();
		throw error;
	}
}

const evaluate = async (cdp, expression) => {
	const { result, exceptionDetails } = await cdp.send("Runtime.evaluate", {
		expression,
		awaitPromise: true,
		returnByValue: true,
	});
	if (exceptionDetails) throw new Error(`Page script failed: ${exceptionDetails.exception?.description ?? exceptionDetails.text}`);
	return result.value;
};

async function shot(args) {
	const { cdp, chrome } = await open(args.url, args.size, args.scale);
	try {
		await sleep(args.wait);
		if (args.eval) {
			await evaluate(cdp, args.eval);
			await sleep(args.evalWait);
		}
		const { data } = await cdp.send("Page.captureScreenshot", { format: "png" });
		fs.mkdirSync(path.dirname(path.resolve(args.out)), { recursive: true });
		fs.writeFileSync(args.out, Buffer.from(data, "base64"));
	} finally {
		await chrome.close();
	}
}

async function runStep(cdp, step) {
	if ("wait" in step) return sleep(step.wait);
	if ("eval" in step) return evaluate(cdp, step.eval);
	if ("waitFor" in step) {
		const selector = JSON.stringify(step.waitFor);
		for (let i = 0; i < 100; i++) {
			if (await evaluate(cdp, `!!document.querySelector(${selector})`)) return;
			await sleep(100);
		}
		throw new Error(`Timed out after 10 s waiting for ${step.waitFor}`);
	}
	const selector = JSON.stringify("click" in step ? step.click : step.type[0]);
	const box = await evaluate(
		cdp,
		`(() => {
			const el = document.querySelector(${selector});
			if (!el) return null;
			el.scrollIntoView({ block: "center", inline: "center" });
			const r = el.getBoundingClientRect();
			return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
		})()`,
	);
	if (!box) throw new Error(`No element matches ${selector}`);
	const mouse = { x: box.x, y: box.y, button: "left", clickCount: 1 };
	await cdp.send("Input.dispatchMouseEvent", { type: "mousePressed", ...mouse });
	await cdp.send("Input.dispatchMouseEvent", { type: "mouseReleased", ...mouse });
	if ("type" in step) {
		for (const char of step.type[1]) {
			await cdp.send("Input.dispatchKeyEvent", { type: "char", text: char });
			await sleep(40);
		}
	}
}

async function record(flowFile, out) {
	const flow = validateFlow(JSON.parse(fs.readFileSync(flowFile, "utf8")));
	if (spawnSync("ffmpeg", ["-version"], { stdio: "ignore" }).error) {
		throw new Error("ffmpeg not found: install it (brew install ffmpeg, apt install ffmpeg) to build the MP4");
	}
	const { cdp, chrome } = await open(flow.url, flow.size, 1);
	try {
		const frames = [];
		cdp.on("Page.screencastFrame", ({ data, metadata, sessionId }) => {
			cdp.send("Page.screencastFrameAck", { sessionId }).catch(() => {});
			const file = path.join(chrome.dir, `frame-${String(frames.length).padStart(5, "0")}.jpg`);
			fs.writeFileSync(file, Buffer.from(data, "base64"));
			frames.push({ file, ts: metadata.timestamp });
		});
		await cdp.send("Page.startScreencast", { format: "jpeg", quality: 90, everyNthFrame: 1 });
		for (const step of flow.steps) await runStep(cdp, step);
		await sleep(500);
		const endTs = Date.now() / 1000;
		await cdp.send("Page.stopScreencast");
		const list = path.join(chrome.dir, "frames.txt");
		fs.writeFileSync(list, concatList(frames, endTs));
		fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
		const ffmpeg = spawnSync(
			"ffmpeg",
			[
				"-y", "-loglevel", "error",
				"-f", "concat", "-safe", "0", "-i", list,
				"-vf", "fps=30,scale=trunc(iw/2)*2:trunc(ih/2)*2:out_range=tv,format=yuv420p",
				"-c:v", "libx264", "-movflags", "+faststart",
				out,
			],
			{ encoding: "utf8" },
		);
		if (ffmpeg.status !== 0) throw new Error(`ffmpeg failed: ${ffmpeg.stderr}`);
	} finally {
		await chrome.close();
	}
}

if (fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
	const [command, ...rest] = process.argv.slice(2);
	try {
		if (command === "shot") {
			const args = parseShotArgs(rest);
			await shot(args);
			console.log(args.out);
		} else if (command === "record" && rest.length === 2) {
			await record(rest[0], rest[1]);
			console.log(rest[1]);
		} else {
			console.error(USAGE);
			process.exit(2);
		}
	} catch (error) {
		console.error(`web.mjs: ${error.message}`);
		process.exit(1);
	}
}
