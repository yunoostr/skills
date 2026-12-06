import { existsSync, readdirSync, readFileSync, realpathSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

function field(frontmatter, key) {
	const line = frontmatter.split("\n").find((l) => l.startsWith(`${key}:`));
	if (!line) return "";
	return line.slice(key.length + 1).trim().replace(/^"(.*)"$/, "$1").trim();
}

export function checkSkill(dir, skillMd, readme) {
	const path = `skills/${dir}/SKILL.md`;
	const match = skillMd.match(/^---\r?\n([\s\S]*?)\r?\n---/);
	if (!match) return [`${path}: no frontmatter block at the top`];
	const problems = [];
	const name = field(match[1], "name");
	if (name !== dir) problems.push(`${path}: name "${name}" must equal the folder "${dir}"`);
	if (!field(match[1], "description")) problems.push(`${path}: description is missing or empty`);
	const linked = readme.split("\n").some((l) => l.trimStart().startsWith("|") && l.includes(`(${path})`));
	if (!linked) problems.push(`README.md: no table row links ${path}`);
	return problems;
}

export function checkRepo(root) {
	const readme = readFileSync(join(root, "README.md"), "utf8");
	const problems = [];
	for (const dir of readdirSync(join(root, "skills")).sort()) {
		const file = join(root, "skills", dir, "SKILL.md");
		if (!existsSync(file)) continue;
		problems.push(...checkSkill(dir, readFileSync(file, "utf8"), readme));
	}
	return problems;
}

if (realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
	const problems = checkRepo(fileURLToPath(new URL("..", import.meta.url)));
	if (problems.length) {
		console.error(problems.join("\n"));
		process.exit(1);
	}
}
