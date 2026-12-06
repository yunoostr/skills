import assert from "node:assert/strict";
import { test } from "node:test";
import { checkSkill } from "./check-skills.mjs";

const readme = "| Skill | What |\n|---|---|\n| [demo](skills/demo/SKILL.md) | A demo. |\n";
const skill = (name, description) => `---\nname: ${name}\ndescription: ${description}\n---\n\n# Demo\n`;

test("a good skill passes", () => {
	assert.deepEqual(checkSkill("demo", skill("demo", '"Does a thing: well."'), readme), []);
	assert.deepEqual(checkSkill("demo", skill("demo", "Does a thing."), readme), []);
});

test("a name that differs from the folder fails", () => {
	const [problem] = checkSkill("demo", skill("other", "Does a thing."), readme);
	assert.match(problem, /name "other" must equal the folder "demo"/);
});

test("a missing or empty description fails", () => {
	assert.match(checkSkill("demo", "---\nname: demo\n---\n", readme)[0], /description/);
	assert.match(checkSkill("demo", skill("demo", '""'), readme)[0], /description/);
});

test("a skill missing from the README fails", () => {
	const [problem] = checkSkill("demo", skill("demo", "Does a thing."), "| Skill | What |\n");
	assert.match(problem, /README\.md: no table row links skills\/demo\/SKILL\.md/);
});

test("a file without frontmatter fails", () => {
	assert.match(checkSkill("demo", "# Demo\n", readme)[0], /no frontmatter/);
});
