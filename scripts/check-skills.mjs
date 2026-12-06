import { existsSync, readdirSync, readFileSync, realpathSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const headings = {
	setup: "Set up a repository",
	plan: "Plan",
	build: "Build",
	delegate: "Delegate",
	ship: "Ship",
	write: "Write",
	improve: "Improve the setup",
};

function field(frontmatter, key) {
	const line = frontmatter.split("\n").find((l) => l.startsWith(`${key}:`));
	if (!line) return "";
	return line.slice(key.length + 1).trim().replace(/^"(.*)"$/, "$1").trim();
}

function headingsLinking(path, readme) {
	const found = [];
	let heading = "";
	for (const line of readme.split("\n")) {
		if (line.startsWith("#")) heading = line.trim();
		else if (line.trimStart().startsWith("|") && line.includes(`(${path})`)) found.push(heading);
	}
	return found;
}

export function checkSkill(category, dir, skillMd, readme) {
	const path = `skills/${category}/${dir}/SKILL.md`;
	const match = skillMd.match(/^---\r?\n([\s\S]*?)\r?\n---/);
	if (!match) return [`${path}: no frontmatter block at the top`];
	const problems = [];
	const name = field(match[1], "name");
	if (name !== dir) problems.push(`${path}: name "${name}" must equal the folder "${dir}"`);
	if (!field(match[1], "description")) problems.push(`${path}: description is missing or empty`);
	const found = headingsLinking(path, readme);
	if (!found.length) problems.push(`README.md: no table row links ${path}`);
	else if (!found.includes(`### ${headings[category]}`)) {
		problems.push(`README.md: the row for ${path} must be under "### ${headings[category]}"`);
	}
	return problems;
}

export function checkRepo(root) {
	const readme = readFileSync(join(root, "README.md"), "utf8");
	const problems = [];
	for (const category of readdirSync(join(root, "skills")).sort()) {
		if (!statSync(join(root, "skills", category)).isDirectory()) continue;
		if (!Object.hasOwn(headings, category)) {
			problems.push(`skills/${category}: not a category folder`);
			continue;
		}
		for (const dir of readdirSync(join(root, "skills", category)).sort()) {
			const file = join(root, "skills", category, dir, "SKILL.md");
			if (!existsSync(file)) continue;
			problems.push(...checkSkill(category, dir, readFileSync(file, "utf8"), readme));
		}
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
