import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { findBase, inlineShots, previewHtml } from "./pr.mjs";

const git = (cwd, ...args) => execFileSync("git", args, { cwd, encoding: "utf8" }).trim();

function fixture() {
	const root = fs.mkdtempSync(path.join(os.tmpdir(), "pr-test-"));
	const remote = path.join(root, "remote.git");
	const repo = path.join(root, "repo");
	git(root, "init", "-q", "--bare", "-b", "main", remote);
	git(root, "init", "-q", "-b", "main", repo);
	git(repo, "config", "user.email", "test@example.com");
	git(repo, "config", "user.name", "Test");
	fs.writeFileSync(path.join(repo, "app.txt"), "app\n");
	git(repo, "add", "app.txt");
	git(repo, "commit", "-q", "-m", "init");
	git(repo, "remote", "add", "origin", remote);
	git(repo, "push", "-q", "origin", "main");
	git(repo, "switch", "-q", "-c", "feat/x");
	return { root, remote, repo };
}

function commitOn(repo, name) {
	fs.writeFileSync(path.join(repo, name), `${name}\n`);
	git(repo, "add", name);
	git(repo, "commit", "-q", "-m", name);
}

test("preview looks like the PR page", () => {
	const html = previewHtml({ title: "feat: add <thing>", bodyHtml: "<h2>Context</h2>", branch: "feat/x", base: "feat/base", commits: 3 });
	assert.match(html, /<title>feat: add &lt;thing&gt;<\/title>/);
	assert.match(html, /wants to merge 3 commits into <code>feat\/base<\/code> from <code>feat\/x<\/code>/);
	assert.match(previewHtml({ title: "t", bodyHtml: "", branch: "a", base: "b", commits: 1 }), /merge 1 commit into/);
	assert.match(html, /<div class="markdown-body"><h2>Context<\/h2><\/div>/);
});

test("inlines local captures into the preview", () => {
	const dir = fs.mkdtempSync(path.join(os.tmpdir(), "pr-inline-"));
	fs.mkdirSync(path.join(dir, "shots"));
	fs.writeFileSync(path.join(dir, "shots", "a.png"), Buffer.from([1, 2, 3]));
	fs.writeFileSync(path.join(dir, "shots", "b.jpg"), Buffer.from([1, 2, 3]));
	const html = inlineShots('<img src="shots/a.png"><img src="shots/b.jpg"><img src="shots/missing.png">', dir);
	assert.match(html, /src="data:image\/png;base64,AQID"/);
	assert.match(html, /src="data:image\/jpeg;base64,AQID"/);
	assert.match(html, /src="shots\/missing.png"/);
});

test("finds main as the base of a branch made from main", () => {
	const { repo } = fixture();
	commitOn(repo, "x.txt");
	git(repo, "push", "-q", "origin", "feat/x");
	assert.equal(findBase(repo), "main");
});

test("finds the parent branch of a stacked branch", () => {
	const { repo } = fixture();
	commitOn(repo, "x.txt");
	git(repo, "push", "-q", "origin", "feat/x");
	git(repo, "switch", "-q", "-c", "feat/y");
	commitOn(repo, "y.txt");
	assert.equal(findBase(repo), "feat/x");
});

test("uses the remote's default branch when it is not main", () => {
	const { repo } = fixture();
	git(repo, "switch", "-q", "-c", "develop", "main");
	git(repo, "push", "-q", "origin", "develop");
	git(repo, "switch", "-q", "-c", "feat/z");
	git(repo, "remote", "set-head", "origin", "develop");
	commitOn(repo, "z.txt");
	assert.equal(findBase(repo), "develop");
});

// Repos from before gh --attach keep the orphan pr-assets branch: never an ancestor of HEAD, so never the base.
test("ignores an old orphan pr-assets branch when it is the only other remote branch", () => {
	const { repo } = fixture();
	commitOn(repo, "x.txt");
	git(repo, "switch", "-q", "--orphan", "pr-assets");
	commitOn(repo, "a.png");
	git(repo, "push", "-q", "origin", "pr-assets");
	git(repo, "switch", "-q", "feat/x");
	git(repo, "update-ref", "-d", "refs/remotes/origin/main");
	assert.equal(findBase(repo), "main");
});
