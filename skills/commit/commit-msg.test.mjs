import assert from "node:assert/strict";
import { test } from "node:test";
import { check } from "./commit-msg.mjs";

test("accepts conventional messages", () => {
	assert.deepEqual(check("feat: add journey navigation"), []);
	assert.deepEqual(check("fix(api): handle streaming errors\n\nThe stream closed early.\n\nRefs JS-12\n"), []);
	assert.deepEqual(check("refactor!: drop the v1 routes"), []);
});

test("ignores git comment lines", () => {
	assert.deepEqual(check("# Please enter the commit message\nchore: bump bun\n# On branch main"), []);
});

test("lets git-generated messages through", () => {
	assert.deepEqual(check("Merge branch 'main' into feat/x"), []);
	assert.deepEqual(check('Revert "feat: add x"'), []);
	assert.deepEqual(check("fixup! feat: add x"), []);
});

test("rejects a missing or unknown type", () => {
	assert.equal(check("add journey navigation").length, 1);
	assert.equal(check("feature: add journey navigation").length, 1);
	assert.equal(check("feat:add journey navigation").length, 1);
});

test("rejects a long header, a final period and a glued body", () => {
	assert.equal(check(`feat: ${"a".repeat(70)}`).length, 1);
	assert.equal(check("feat: add x.").length, 1);
	assert.equal(check("feat: add x\nbody right away").length, 1);
});

test("rejects AI attribution", () => {
	assert.equal(check("feat: add x\n\nCo-Authored-By: Claude <noreply@anthropic.com>").length, 1);
	assert.equal(check("feat: add x\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)").length, 1);
	assert.deepEqual(check("feat: add x\n\nCo-Authored-By: Jane <jane@example.com>"), []);
});

test("runs when called through a symlink, as installed skills are", async () => {
	const { mkdtempSync, symlinkSync, writeFileSync } = await import("node:fs");
	const { tmpdir } = await import("node:os");
	const { join } = await import("node:path");
	const { spawnSync } = await import("node:child_process");
	const { fileURLToPath } = await import("node:url");
	const dir = mkdtempSync(join(tmpdir(), "commit-msg-"));
	const link = join(dir, "commit-msg.mjs");
	symlinkSync(fileURLToPath(new URL("./commit-msg.mjs", import.meta.url)), link);
	writeFileSync(join(dir, "msg"), "bad message\n");
	assert.equal(spawnSync(process.execPath, [link, join(dir, "msg")]).status, 1);
});
