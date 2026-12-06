---
name: pull-request
description: Open or update a pull request with a description you preview and approve before anything is pushed.
argument-hint: "[issue ID, e.g. MIRA-17]"
disable-model-invocation: true
---

# Pull request

The user typed `/pull-request`: build the description, show it as it will look on GitHub, and push or create nothing until their explicit ok on that preview.

Agents that open pull requests without this skill are held to the same template by the repo's `pr-check` workflow, which runs `pr-check.mjs` from this folder. If the repo has no such workflow, read `install-check.md` and offer to install it before step 1.

## Template

The repo's `.github/pull_request_template.md` is the single source of truth. Without one, use this (it is `template.md` in this folder):

```markdown
## Context
<2-4 sentences: the problem or the goal, for whom, and why now.>

## What changed
- <grouped by area, one short line per change a reviewer should know about>

## Screenshots <!-- optional -->
<captures, each with one line on what to look at>

## How to test
1. <exact commands and clicks, with the expected result>

## Notes <!-- optional -->
- <decisions taken on the way, known gaps, follow-ups>

Refs <ISSUE-ID>
```

- Every section needs content, except the ones marked `<!-- optional -->`, which you drop when empty. No `<placeholder>` line is left.
- `Refs <ID>` uses the ID the user passed to `/pull-request` first, otherwise the one in the branch name or commits. Add `Fixes #<n>` for a GitHub issue this pull request closes. Leave both out when there is no issue.
- The title follows the commit format: `<type>(<scope>): <what changes>`, 72 characters at most, no final period.
- Write in the language of the repo's template. Call the Skill tool with "anti-slop" for the wording. Credit no AI tool.

## Working folder

`<dir>` is `$(git rev-parse --path-format=absolute --git-common-dir)/pull-requests/<branch with / replaced by ->`. It sits inside `.git`, so drafts are never committed. It holds `body.md`, `shots/` and `preview.html`.

## Steps

1. **Find the base.** `node <this folder>/pr.mjs base` prints `<base>`: the default branch, or the parent of a stacked branch. A stacked pull request says so in Context and merges after its base.
2. **Read the work.** `git log origin/<base>..HEAD`, `git diff origin/<base>...HEAD --stat`, the files that matter, and the issue when there is one.
3. **Run the repo's own checks**, the commands its CI runs. Stop on red and tell the user what failed.
4. **Capture, only when something visible changed.** Call the Skill tool with "capture", with `<dir>/shots/` as the folder. Skip this step for a change nobody can see, and prove it under "How to test" with a command and its output.
5. **Write `<dir>/body.md`** from the template. Reference each capture as `![<caption>](shots/<file>)`. Check it: `node <this folder>/pr-check.mjs <template file> --title "<title>" --body-file <dir>/body.md` prints nothing.
6. **Preview.** `node <this folder>/pr.mjs preview <dir> --title "<title>" --base <base>`, then open `<dir>/preview.html` in a browser or give its absolute path. Add one line on what the pull request contains, and ask: `Push and open the pull request? (yes / change something)`. Only an explicit yes ("yes", "ok", "go", "vas-y") counts, and only for this preview. Anything else is a change: apply it, preview again, wait again.
7. **After the ok, in this order:**
   1. `node <this folder>/pr.mjs publish <dir>`, skipped without captures. It puts them on the `pr-assets` branch, never on the pull request's branch, and points `body.md` at their pinned URLs.
   2. `git push -u origin <branch>`.
   3. `gh pr edit <branch> --title "<title>" --body-file <dir>/body.md` when `gh pr view <branch>` finds a pull request, else `gh pr create --base <base> --head <branch> --title "<title>" --body-file <dir>/body.md`.
   4. `node <this folder>/pr-wait.mjs <n>` waits for the checks and prints the failing lines. On a failure, fix it, push, and run it again.
   5. Reply with the pull request link.

Never merge, never push to someone else's branch, never push `pr-assets` content to the pull request's branch.

## Captures on GitHub

`gh` cannot upload images, so `pr.mjs publish` pushes `shots/*` (PNG, JPG, WebP, MP4) to the orphan branch `pr-assets`, one folder per pull request branch, and rewrites each `shots/<file>` in `body.md` to `https://github.com/<owner>/<repo>/blob/<sha>/<path>?raw=true`. On a private repo that pinned form is the only one that shows for a signed-in reader; a bare `raw.githubusercontent.com` URL breaks there. On a public repo the captures are public too. `pr.mjs publish <dir> --pr <n>` also updates the body of an existing pull request.
