import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { blobUrl, branchSlug, findBase, inlineShots, previewHtml, publishAssets, repoUrl, rewriteShots } from "./pr.mjs";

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
	const file = (name, bytes) => {
		const target = path.join(root, name);
		fs.writeFileSync(target, Buffer.from(bytes));
		return target;
	};
	return { root, remote, repo, file };
}

function commitOn(repo, name) {
	fs.writeFileSync(path.join(repo, name), `${name}\n`);
	git(repo, "add", name);
	git(repo, "commit", "-q", "-m", name);
}

test("parses ssh and https remotes", () => {
	const expected = "https://github.com/acme/app";
	assert.equal(repoUrl("git@github.com:acme/app.git"), expected);
	assert.equal(repoUrl("https://github.com/acme/app.git"), expected);
	assert.equal(repoUrl("https://github.com/acme/app"), expected);
	assert.throws(() => repoUrl("https://gitlab.com/a/b.git"));
	assert.equal(branchSlug("feat/dark-mode"), "feat-dark-mode");
});

test("pins a capture to a blob URL, with ?raw=true on everything but videos", () => {
	const repo = "https://github.com/o/r";
	assert.equal(blobUrl(repo, "abc", "feat-x/01-home.png"), `${repo}/blob/abc/feat-x/01-home.png?raw=true`);
	assert.equal(blobUrl(repo, "abc", "feat-x/flow.mp4"), `${repo}/blob/abc/feat-x/flow.mp4`);
	assert.equal(blobUrl(repo, "abc", "feat-x/a b.png"), `${repo}/blob/abc/feat-x/a%20b.png?raw=true`);
});

test("rewrites every shots/<file> reference and nothing else", () => {
	const urls = { "01-home.png": "https://u/1?raw=true", "flow.mp4": "https://u/flow.mp4" };
	const body = [
		"![home](shots/01-home.png)",
		'<img src="./shots/01-home.png" width="260">',
		"[video](shots/flow.mp4)",
		"![other](shots/missing.png)",
		"![kept](other-shots/01-home.png)",
		"![kept](https://x/shots/01-home.png)",
		"![kept](shots/01-home.png.bak)",
	].join("\n");
	assert.equal(
		rewriteShots(body, urls),
		[
			"![home](https://u/1?raw=true)",
			'<img src="https://u/1?raw=true" width="260">',
			"[video](https://u/flow.mp4)",
			"![other](shots/missing.png)",
			"![kept](other-shots/01-home.png)",
			"![kept](https://x/shots/01-home.png)",
			"![kept](shots/01-home.png.bak)",
		].join("\n"),
	);
});

test("creates pr-assets as an orphan, one folder per branch", () => {
	const { remote, repo, file } = fixture();
	const { sha, paths } = publishAssets({ repoDir: repo, branch: "feat/x", files: [file("a.png", [1, 2, 3])] });
	assert.deepEqual(paths, ["feat-x/a.png"]);
	assert.equal(git(remote, "rev-list", "--count", sha), "1");
	assert.deepEqual([...execFileSync("git", ["show", `${sha}:feat-x/a.png`], { cwd: remote })], [1, 2, 3]);
	assert.equal(git(remote, "rev-parse", "pr-assets"), sha);
});

test("republishing keeps the old commit reachable", () => {
	const { remote, repo, file } = fixture();
	const first = publishAssets({ repoDir: repo, branch: "feat/x", files: [file("a.png", [1])] }).sha;
	const second = publishAssets({ repoDir: repo, branch: "feat/x", files: [file("a.png", [2])] }).sha;
	assert.notEqual(first, second);
	assert.equal(git(remote, "rev-parse", `${second}^`), first);
	assert.deepEqual([...execFileSync("git", ["show", `${first}:feat-x/a.png`], { cwd: remote })], [1]);
});

test("publishing leaves the working branch untouched", () => {
	const { repo, file } = fixture();
	fs.writeFileSync(path.join(repo, "wip.txt"), "uncommitted\n");
	const state = () => ({
		branch: git(repo, "branch", "--show-current"),
		head: git(repo, "rev-parse", "HEAD"),
		status: git(repo, "status", "--porcelain"),
		worktrees: git(repo, "worktree", "list"),
	});
	const before = state();
	publishAssets({ repoDir: repo, branch: "feat/x", files: [file("a.png", [9])] });
	assert.deepEqual(state(), before);
});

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

test("ignores pr-assets when looking for the base", () => {
	const { repo, file } = fixture();
	commitOn(repo, "x.txt");
	publishAssets({ repoDir: repo, branch: "feat/x", files: [file("a.png", [1])] });
	assert.equal(findBase(repo), "main");
});
