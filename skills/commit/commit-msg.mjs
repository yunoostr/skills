#!/usr/bin/env node
import { readFileSync, realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";

const TYPES = ["feat", "fix", "refactor", "perf", "docs", "test", "ci", "chore"];
const HEADER = new RegExp(`^(${TYPES.join("|")})(\\([a-z0-9-]+\\))?!?: \\S`);
const MAX_HEADER = 72;
const GIT_GENERATED = /^(Merge |Revert "|fixup! |squash! |amend! )/;
const AI_CREDIT = /^co-authored-by:.*\b(claude|anthropic|openai|codex|copilot|cursor|gemini)\b|generated (with|by) .*\b(claude|ai|codex|copilot|cursor|gemini)\b/im;

const FORMAT = `Expected format:

  <type>(<optional scope>): <what changes>

  <optional body: why, in a few lines>

  Refs <ISSUE-ID>

type is one of: ${TYPES.join(", ")}
The first line is imperative, in English, ${MAX_HEADER} characters at most, with no final period.
No AI attribution (Co-Authored-By: Claude, "Generated with ...").`;

export function check(raw) {
	const lines = raw
		.split("\n")
		.filter((line) => !line.startsWith("#"))
		.join("\n")
		.trim()
		.split("\n");
	const header = lines[0] ?? "";
	if (GIT_GENERATED.test(header)) return [];

	const errors = [];
	if (!HEADER.test(header)) errors.push(`First line "${header}" does not start with "<type>: " or "<type>(<scope>): ".`);
	if (header.length > MAX_HEADER) errors.push(`First line is ${header.length} characters, the limit is ${MAX_HEADER}.`);
	if (header.endsWith(".")) errors.push("First line ends with a period.");
	if (lines.length > 1 && lines[1] !== "") errors.push("The second line must be empty.");
	if (AI_CREDIT.test(lines.join("\n"))) errors.push("The message credits an AI tool.");
	return errors;
}

if (realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
	const errors = check(readFileSync(process.argv[2], "utf8"));
	if (errors.length > 0) {
		console.error(`Commit message rejected:\n${errors.map((e) => `- ${e}`).join("\n")}\n\n${FORMAT}`);
		process.exit(1);
	}
}
