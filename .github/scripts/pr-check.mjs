#!/usr/bin/env node
import { readFileSync, realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";

const TYPES = ["feat", "fix", "refactor", "perf", "docs", "test", "ci", "chore"];
const HEADER = new RegExp(`^(${TYPES.join("|")})(\\([a-z0-9-]+\\))?!?: \\S`);
const MAX_HEADER = 72;
const AI_CREDIT = /^co-authored-by:.*\b(claude|anthropic|openai|codex|copilot|cursor|gemini)\b|generated (with|by) .*\b(claude|ai|codex|copilot|cursor|gemini)\b/im;
const TRAILER = /^(refs|fixes|closes) /i;
const HTML_TAG = /^<\/?(details|summary|br|hr|p|div|table|thead|tbody|tr|td|th|ul|ol|li|picture|video|source|img|a|kbd|sub|sup)(\s[^<>]*)?\/?>$/i;

export function parseTemplate(text) {
	return headings(text).map(({ name, optional }) => ({ name, optional }));
}

function headings(text) {
	const found = [];
	let fenced = false;
	text.split("\n").forEach((line, index) => {
		if (/^\s*(```|~~~)/.test(line)) fenced = !fenced;
		const match = !fenced && /^## (.+?)\s*$/.exec(line);
		if (!match) return;
		const optional = /<!--\s*optional\s*-->/i.test(match[1]);
		const name = match[1].replace(/<!--.*?-->/g, "").trim();
		found.push({ name, optional, index });
	});
	return found;
}

function sections(body) {
	const lines = body.split("\n");
	return headings(body).map((heading, i, all) => {
		const end = all[i + 1]?.index ?? lines.length;
		const content = lines
			.slice(heading.index + 1, end)
			.join("\n")
			.replace(/<!--[\s\S]*?-->/g, "")
			.split("\n")
			.filter((line) => !TRAILER.test(line.trim()))
			.join("\n")
			.trim();
		return { name: heading.name, content };
	});
}

export function check({ title, body, template }) {
	const errors = [];
	if (!HEADER.test(title)) errors.push(`Title "${title}" does not start with "<type>: " or "<type>(<scope>): ".`);
	if (title.length > MAX_HEADER) errors.push(`Title is ${title.length} characters, the limit is ${MAX_HEADER}.`);
	if (title.endsWith(".")) errors.push("Title ends with a period.");

	const expected = parseTemplate(template);
	const found = sections(body);
	let last = -1;
	for (const { name, optional } of expected) {
		const index = found.findIndex((section) => section.name === name);
		if (index === -1) {
			if (!optional) errors.push(`Section "## ${name}" is missing.`);
			continue;
		}
		if (index < last) errors.push(`Section "## ${name}" comes before a section that precedes it in the template.`);
		last = Math.max(last, index);
		if (!optional && found[index].content === "") errors.push(`Section "## ${name}" is empty.`);
	}

	let fenced = false;
	body.split("\n").forEach((line, i) => {
		if (/^\s*(```|~~~)/.test(line)) fenced = !fenced;
		const text = line.trim().replace(/^(-|\d+\.)\s+/, "").replace(/^refs\s+/i, "");
		if (!fenced && /^<[^<>]+>$/.test(text) && !HTML_TAG.test(text) && !text.startsWith("<!--")) errors.push(`Line ${i + 1} is still a placeholder from the template: ${line.trim()}`);
	});

	if (AI_CREDIT.test(`${title}\n${body}`)) errors.push("The title or body credits an AI tool.");
	return errors;
}

export function expectation(template) {
	const list = parseTemplate(template)
		.map(({ name, optional }) => `  ## ${name}${optional ? " (optional)" : ""}`)
		.join("\n");
	return `Expected title:

  <type>(<optional scope>): <what changes>

type is one of: ${TYPES.join(", ")}
The title is imperative, ${MAX_HEADER} characters at most, with no final period.

Expected body, with these headings in this order, each section filled in and no <placeholder> left:

${list}

No AI attribution (Co-Authored-By: Claude, "Generated with ...").`;
}

function main(argv) {
	const templateFile = argv[0]?.startsWith("--") ? undefined : argv[0];
	const option = (name) => {
		const index = argv.indexOf(name);
		return index === -1 ? undefined : argv[index + 1];
	};
	if (!templateFile) {
		console.error("Usage: node pr-check.mjs <template file> [--title <title>] [--body-file <file>]");
		return 2;
	}
	const template = readFileSync(templateFile, "utf8");
	const title = option("--title") ?? process.env.PR_TITLE ?? "";
	const bodyFile = option("--body-file");
	const body = bodyFile ? readFileSync(bodyFile, "utf8") : (process.env.PR_BODY ?? "");
	const errors = check({ title, body, template });
	if (errors.length === 0) return 0;
	console.error(`Pull request rejected:\n${errors.map((e) => `- ${e}`).join("\n")}\n\n${expectation(template)}`);
	return 1;
}

if (realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) process.exit(main(process.argv.slice(2)));
