import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { check as checkCommit } from "../commit/commit-msg.mjs";
import { check, expectation, parseTemplate } from "./pr-check.mjs";

const template = readFileSync(new URL("./template.md", import.meta.url), "utf8");
const title = "feat(auth): add magic link sign-in";
const body = `## Context
Users forget passwords. Magic links remove the reset flow.

## What changed
- Auth: add the /magic route

## How to test
1. Run \`bun test\`, expect 12 passing.

Refs MIRA-17
`;
const run = (overrides = {}) => check({ title, body, template, ...overrides });

test("reads the headings of the template and which are optional", () => {
	assert.deepEqual(parseTemplate(template), [
		{ name: "Context", optional: false },
		{ name: "What changed", optional: false },
		{ name: "Screenshots", optional: true },
		{ name: "How to test", optional: false },
		{ name: "Notes", optional: true },
	]);
});

test("accepts a filled body without its optional sections", () => {
	assert.deepEqual(run(), []);
});

test("accepts screenshot tables, one window size per heading", () => {
	const shots = [
		"## Screenshots",
		"### Mobile (390×844)",
		"",
		"| Before | After |",
		"| --- | --- |",
		"| ![Sign-in, before](shots/01-sign-in-before.png) | ![Sign-in, after](shots/02-sign-in-after.png) |",
		"",
		"The error now sits under the field.",
		"",
		"### Desktop (1280×800)",
		"",
		"![Dashboard](shots/03-dashboard.png)",
		"",
		"## How to test",
	].join("\n");
	assert.deepEqual(run({ body: body.replace("## How to test", shots) }), []);
});

test("accepts optional sections when present, with the template's comment kept", () => {
	const full = body
		.replace("## How to test", "## Screenshots <!-- optional -->\n![home](https://x/y.png)\nThe new button.\n\n## How to test")
		.replace("\nRefs", "\n## Notes\n- Kept the old route.\n\nRefs");
	assert.deepEqual(run({ body: full }), []);
});

test("rejects a missing required section", () => {
	const errors = run({ body: body.replace(/## What changed\n.*\n\n/, "") });
	assert.equal(errors.length, 1);
	assert.match(errors[0], /"## What changed" is missing/);
});

test("rejects sections out of order", () => {
	const swapped = body.replace("## Context", "## TMP").replace("## What changed", "## Context").replace("## TMP", "## What changed");
	assert.match(run({ body: swapped }).join("\n"), /comes before/);
});

test("rejects an empty required section", () => {
	const errors = run({ body: body.replace(/Users forget.*\n/, "<!-- why -->\n") });
	assert.deepEqual(errors, ['Section "## Context" is empty.']);
});

test("a trailing Refs line does not fill an empty section", () => {
	const errors = run({ body: "## Context\nwhy\n\n## What changed\n- x\n\n## How to test\n\nRefs MIRA-17\n" });
	assert.deepEqual(errors, ['Section "## How to test" is empty.']);
});

test("rejects a placeholder left from the template", () => {
	assert.equal(run({ body: template }).filter((e) => e.includes("placeholder")).length, 6);
	const left = run({ body: body.replace("Refs MIRA-17", "Refs <ISSUE-ID>") });
	assert.match(left[0], /Line 10 is still a placeholder/);
});

test("lets HTML tags and fenced code alone on a line through", () => {
	const html = `${body}\n<details>\n<summary>Log</summary>\n\n\`\`\`\n<some output>\n\`\`\`\n</details>\n`;
	assert.deepEqual(run({ body: html }), []);
});

test("rejects an AI credit in the body or the title", () => {
	assert.equal(run({ body: `${body}\n🤖 Generated with [Claude Code](https://claude.com/claude-code)` }).length, 1);
	assert.equal(run({ body: `${body}\nCo-Authored-By: Claude <noreply@anthropic.com>` }).length, 1);
	assert.deepEqual(run({ body: `${body}\nCo-Authored-By: Jane <jane@example.com>` }), []);
});

test("rejects a bad title", () => {
	assert.equal(run({ title: "Add magic link" }).length, 1);
	assert.equal(run({ title: "feature: add magic link" }).length, 1);
	assert.equal(run({ title: `feat: ${"a".repeat(70)}` }).length, 1);
	assert.equal(run({ title: "feat: add magic link." }).length, 1);
	assert.equal(run({ title: "" }).length, 1);
});

test("judges a title like commit-msg.mjs judges a first line", () => {
	const titles = [
		"feat: add x",
		"fix(api): handle errors",
		"refactor!: drop v1",
		"feat(Auth): upper scope",
		"feat:add x",
		"feature: add x",
		"add x",
		"feat: add x.",
		`feat: ${"a".repeat(70)}`,
		"chore(deps-dev)!: bump",
		"feat(): empty scope",
	];
	for (const t of titles) {
		assert.equal(run({ title: t }).length === 0, checkCommit(t).length === 0, t);
	}
});

test("lists the title format and the template headings", () => {
	const text = expectation(template);
	assert.match(text, /<type>\(<optional scope>\): <what changes>/);
	assert.match(text, /## Screenshots \(optional\)/);
	assert.match(text, /## How to test\n/);
});
