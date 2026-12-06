import assert from "node:assert/strict";
import { test } from "node:test";
import { errorExcerpt, parseDuration, runIdFromLink, summarize } from "./pr-wait.mjs";

test("parseDuration reads s, m, h and defaults to minutes", () => {
	assert.equal(parseDuration("90s"), 90);
	assert.equal(parseDuration("20m"), 1200);
	assert.equal(parseDuration("1h"), 3600);
	assert.equal(parseDuration("5"), 300);
	assert.throws(() => parseDuration("soon"));
});

test("summarize splits checks by bucket", () => {
	const s = summarize([
		{ bucket: "pass" },
		{ bucket: "fail" },
		{ bucket: "cancel" },
		{ bucket: "pending", state: "IN_PROGRESS" },
		{ bucket: "skipping" },
	]);
	assert.equal(s.passed.length, 2);
	assert.equal(s.failed.length, 2);
	assert.equal(s.pending.length, 1);
});

test("runIdFromLink reads the run of a job link", () => {
	assert.equal(runIdFromLink("https://github.com/o/r/actions/runs/42/job/7"), "42");
	assert.equal(runIdFromLink(""), null);
});

test("errorExcerpt keeps the lines before the first error", () => {
	const log = ["a", "b", "boom", "##[error]exit 1", "cleanup"].map((l) => `job\tstep\t2026-01-01T00:00:00Z ${l}`).join("\n");
	assert.deepEqual(errorExcerpt(log, 2), ["boom", "##[error]exit 1"]);
	assert.deepEqual(errorExcerpt("x\ny\nz", 2), ["y", "z"]);
});
