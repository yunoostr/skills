#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";

const gh = (args) => {
	const r = spawnSync("gh", args, { encoding: "utf8" });
	return { code: r.status ?? 1, out: (r.stdout || "").trim(), err: (r.stderr || "").trim() };
};

export function parseDuration(text) {
	const m = /^(\d+)\s*(s|m|h)?$/.exec(String(text).trim());
	if (!m) throw new Error(`Invalid duration: ${text}`);
	return Number(m[1]) * ({ s: 1, m: 60, h: 3600 }[m[2] || "m"]);
}

export function summarize(checks) {
	const pending = checks.filter((c) => ["PENDING", "QUEUED", "IN_PROGRESS"].includes(c.state) || c.bucket === "pending");
	const failed = checks.filter((c) => c.bucket === "fail" || c.bucket === "cancel");
	const passed = checks.filter((c) => c.bucket === "pass" || c.bucket === "skipping");
	return { pending, failed, passed };
}

export function errorExcerpt(log, size) {
	const lines = log.split("\n").map((l) => l.replace(/^[^\t]*\t[^\t]*\t\S+Z /, ""));
	const end = lines.findIndex((l) => l.includes("##[error]"));
	if (end === -1) return lines.slice(-size);
	return lines.slice(Math.max(0, end - size + 1), end + 1);
}

export function runIdFromLink(link) {
	const m = /\/actions\/runs\/(\d+)/.exec(link || "");
	return m ? m[1] : null;
}

function readChecks(pr, repo) {
	const r = gh(["pr", "checks", pr, ...repo, "--json", "name,state,bucket,link,workflow"]);
	if (r.code !== 0 && !r.out) return null;
	try {
		return JSON.parse(r.out);
	} catch {
		return null;
	}
}

function main(argv) {
	let pr = "";
	let repo = [];
	let timeout = 20 * 60;
	let interval = 20;
	let logLines = 30;
	for (let i = 0; i < argv.length; i++) {
		if (argv[i] === "--repo" || argv[i] === "-R") repo = ["-R", argv[++i]];
		else if (argv[i] === "--timeout") timeout = parseDuration(argv[++i]);
		else if (argv[i] === "--interval") interval = parseDuration(`${argv[++i]}s`);
		else if (argv[i] === "--log-lines") logLines = Number(argv[++i]);
		else pr = argv[i];
	}
	if (!pr) {
		console.error("Usage: pr-wait.mjs <n|branch> [-R owner/repo] [--timeout 20m] [--interval 20] [--log-lines 30]");
		return 2;
	}
	const deadline = Date.now() + timeout * 1000;
	let checks = readChecks(pr, repo);
	let waited = false;
	while (Date.now() < deadline) {
		checks = readChecks(pr, repo);
		if (checks && checks.length && summarize(checks).pending.length === 0) break;
		waited = true;
		spawnSync("sleep", [String(interval)]);
	}
	const info = gh(["pr", "view", pr, ...repo, "--json", "number,url,state,mergeable,reviewDecision,headRefOid", "--jq", "[.number,.url,.state,.mergeable,(.reviewDecision // \"\"),.headRefOid[0:7]]|@tsv"]).out.split("\t");
	console.log(`PR #${info[0]} ${info[1]}`);
	console.log(`State: ${info[2]}, mergeable: ${info[3]}, review: ${info[4] || "none"}, commit: ${info[5]}`);
	if (!checks || !checks.length) {
		console.log("No check found.");
		return 3;
	}
	const { pending, failed, passed } = summarize(checks);
	for (const c of checks) console.log(`  ${c.bucket.padEnd(8)} ${c.workflow ? `${c.workflow} / ` : ""}${c.name}`);
	if (pending.length) {
		console.log(`Timed out (${timeout} s): ${pending.length} check(s) still running.`);
		return 4;
	}
	if (!failed.length) {
		console.log(`CI green (${passed.length} check(s))${waited ? "" : ", already finished"}.`);
		return 0;
	}
	const runs = [...new Set(failed.map((c) => runIdFromLink(c.link)).filter(Boolean))];
	for (const id of runs) {
		const log = gh(["run", "view", id, ...repo, "--log-failed"]);
		console.log(`\n--- Failed, run ${id}: lines before the first error ---`);
		console.log(errorExcerpt(log.out, logLines).join("\n"));
	}
	return 1;
}

if (realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) process.exit(main(process.argv.slice(2)));
