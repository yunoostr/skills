#!/usr/bin/env node
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const USAGE = `Usage:
  node android.mjs shot <out.png> [--serial <id>]
  node android.mjs record start [--serial <id>]
  node android.mjs record stop <out.mp4> [--serial <id>]`;

const SEGMENT_SECONDS = 170;
const REMOTE_DIR = "/sdcard";

export function parseCliArgs(argv) {
	const { values, positionals } = parseArgs({
		args: argv,
		allowPositionals: true,
		options: { serial: { type: "string" } },
	});
	return { serial: values.serial, positionals };
}

export function parseDevices(output) {
	return output
		.split("\n")
		.slice(1)
		.map((line) => line.trim().split(/\s+/))
		.filter(([, state]) => state === "device")
		.map(([serial]) => serial);
}

export function pickSerial(devices, requested) {
	if (requested) {
		if (!devices.includes(requested)) {
			throw new Error(`Device ${requested} is not listed as ready by adb devices`);
		}
		return requested;
	}
	if (devices.length === 0) {
		throw new Error("No device: start the emulator or connect a phone, then check adb devices");
	}
	if (devices.length > 1) {
		throw new Error(`Several devices (${devices.join(", ")}): pass --serial <id>`);
	}
	return devices[0];
}

export const segmentName = (runId, index) => `capture-${runId}-${String(index).padStart(3, "0")}.mp4`;

export function remoteSegments(lsOutput, runId) {
	const pattern = new RegExp(`^capture-${runId}-\\d+\\.mp4$`);
	return lsOutput
		.split("\n")
		.map((line) => line.trim())
		.filter((name) => pattern.test(name))
		.sort();
}

export function concatList(files) {
	if (files.length === 0) throw new Error("The recording holds no segment");
	const lines = files.map((file) => `file '${file.replaceAll("'", "'\\''")}'`);
	return `ffconcat version 1.0\n${lines.join("\n")}\n`;
}

export const stateDir = (serial) =>
	path.join(os.tmpdir(), "capture-android", serial.replace(/[^\w.-]/g, "_"));

function findAdb() {
	const sdk = [process.env.ANDROID_HOME, process.env.ANDROID_SDK_ROOT, `${os.homedir()}/Library/Android/sdk`, `${os.homedir()}/Android/Sdk`];
	const local = sdk.filter(Boolean).map((dir) => path.join(dir, "platform-tools", "adb"));
	return (process.env.PATH ?? "")
		.split(path.delimiter)
		.filter(Boolean)
		.map((dir) => path.join(dir, "adb"))
		.concat(local)
		.find((file) => fs.existsSync(file));
}

const ADB = findAdb();

function adb(serial, args, options = {}) {
	if (!ADB) throw new Error("adb not found: install the Android SDK platform-tools and put adb on PATH, or set ANDROID_HOME");
	const result = spawnSync(ADB, serial ? ["-s", serial, ...args] : args, { encoding: options.binary ? "buffer" : "utf8", maxBuffer: 256 * 1024 * 1024 });
	if (result.error || result.status !== 0) {
		const detail = result.error?.message ?? String(result.stderr).trim();
		throw new Error(`adb ${args.join(" ")} failed: ${detail}`);
	}
	return result.stdout;
}

const alive = (pid) => {
	try {
		process.kill(pid, 0);
		return true;
	} catch {
		return false;
	}
};

const readState = (dir) => {
	try {
		return JSON.parse(fs.readFileSync(path.join(dir, "state.json"), "utf8"));
	} catch {}
};

function needFfmpeg() {
	if (spawnSync("ffmpeg", ["-version"], { stdio: "ignore" }).error) {
		throw new Error("ffmpeg not found: install it (brew install ffmpeg, apt install ffmpeg) to join the segments");
	}
}

function shot(serial, out) {
	const png = adb(serial, ["exec-out", "screencap", "-p"], { binary: true });
	if (png.subarray(1, 4).toString() !== "PNG") throw new Error("screencap did not return a PNG");
	fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
	fs.writeFileSync(out, png);
}

async function loop(serial, runId, dir) {
	const stopFile = path.join(dir, "stop");
	let short = 0;
	for (let index = 0; !fs.existsSync(stopFile); index++) {
		const began = Date.now();
		await new Promise((resolve) =>
			spawn(ADB, ["-s", serial, "shell", "screenrecord", "--time-limit", String(SEGMENT_SECONDS), `${REMOTE_DIR}/${segmentName(runId, index)}`], { stdio: "ignore" }).on("exit", resolve),
		);
		short = Date.now() - began < 2000 && !fs.existsSync(stopFile) ? short + 1 : 0;
		if (short >= 3) {
			console.error(`3 segments in a row lasted under 2 s: is ${serial} still online?`);
			return;
		}
	}
}

async function start(serial) {
	needFfmpeg();
	const dir = stateDir(serial);
	const state = readState(dir);
	if (state) {
		throw new Error(
			alive(state.pid)
				? `A recording is already running on ${serial}: run record stop first`
				: `The last recording on ${serial} was not collected: run record stop first`,
		);
	}
	const runId = Date.now().toString(36);
	fs.mkdirSync(dir, { recursive: true });
	const log = fs.openSync(path.join(dir, "loop.log"), "a");
	const child = spawn(process.execPath, [fileURLToPath(import.meta.url), "_loop", serial, runId, dir], { detached: true, stdio: ["ignore", log, log] });
	child.unref();
	fs.writeFileSync(path.join(dir, "state.json"), JSON.stringify({ pid: child.pid, runId }));
	for (let i = 0; i < 40; i++) {
		if (remoteSegments(adb(serial, ["shell", "ls", REMOTE_DIR]), runId).length) {
			console.log(`recording on ${serial}, stop with: node android.mjs record stop <out.mp4>`);
			return;
		}
		if (!alive(child.pid)) break;
		await sleep(500);
	}
	process.kill(child.pid);
	fs.rmSync(dir, { recursive: true, force: true });
	throw new Error("No segment appeared on the device in 20 s, see adb logcat");
}

async function stop(serial, out) {
	needFfmpeg();
	const dir = stateDir(serial);
	const state = readState(dir);
	if (!state) throw new Error(`No recording to stop on ${serial}: run record start first`);
	fs.writeFileSync(path.join(dir, "stop"), "");
	for (let i = 0; i < 60 && alive(state.pid); i++) {
		spawnSync(ADB, ["-s", serial, "shell", "pkill -INT screenrecord || kill -2 $(pidof screenrecord)"], { stdio: "ignore" });
		await sleep(500);
	}
	if (alive(state.pid)) process.kill(state.pid);
	const names = remoteSegments(adb(serial, ["shell", "ls", REMOTE_DIR]), state.runId);
	const pulled = path.join(dir, "pulled");
	fs.rmSync(pulled, { recursive: true, force: true });
	fs.mkdirSync(pulled);
	const files = names.map((name) => {
		adb(serial, ["pull", `${REMOTE_DIR}/${name}`, path.join(pulled, name)]);
		return path.join(pulled, name);
	});
	const list = path.join(dir, "segments.txt");
	fs.writeFileSync(list, concatList(files.filter((file) => fs.statSync(file).size > 0)));
	fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
	const ffmpeg = spawnSync(
		"ffmpeg",
		[
			"-y", "-loglevel", "error",
			"-f", "concat", "-safe", "0", "-i", list,
			"-vf", "scale=trunc(iw/2)*2:trunc(ih/2)*2,format=yuv420p",
			"-c:v", "libx264", "-preset", "veryfast", "-movflags", "+faststart",
			out,
		],
		{ encoding: "utf8" },
	);
	if (ffmpeg.status !== 0) throw new Error(`ffmpeg failed, the segments stay in ${pulled} and on the device: ${ffmpeg.stderr}`);
	for (const name of names) adb(serial, ["shell", "rm", "-f", `${REMOTE_DIR}/${name}`]);
	fs.rmSync(dir, { recursive: true, force: true });
}

if (fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
	try {
		const [first, ...more] = process.argv.slice(2);
		if (first === "_loop") {
			const [serial, runId, dir] = more;
			await loop(serial, runId, dir);
		} else {
			const { serial: requested, positionals } = parseCliArgs(process.argv.slice(2));
			const [command, sub, out] = positionals;
			const usage = () => {
				console.error(USAGE);
				process.exit(2);
			};
			if (command !== "shot" && command !== "record") usage();
			if (command === "shot" && (!sub || out)) usage();
			if (command === "record" && !(sub === "start" && !out) && !(sub === "stop" && out)) usage();
			const serial = pickSerial(parseDevices(adb(undefined, ["devices"])), requested);
			if (command === "shot") {
				shot(serial, sub);
				console.log(sub);
			} else if (sub === "start") await start(serial);
			else {
				await stop(serial, out);
				console.log(out);
			}
		}
	} catch (error) {
		console.error(`android.mjs: ${error.message}`);
		process.exit(1);
	}
}
