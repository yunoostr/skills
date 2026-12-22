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
<one table per window size, size in its ### heading, one line on what to look at>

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

## Screenshots layout

Captures are grouped by window size, one `### <device> (<width>×<height>)` heading per size, so every image in a table has the same size and the rows line up. Under each heading:

- **Before and after**: one row per screen, the old state on the left.
- **New screens** with no before: side by side in one row, one column per screen.
- **One wide screen** (a desktop page alone): the image on its own line, no table.
- **A video** (MP4) goes on its own line outside any table: alone in its paragraph GitHub plays it, anywhere else it is a link.

```markdown
### Mobile (390×844)

| Before | After |
| --- | --- |
| ![Sign-in, before](shots/01-sign-in-before.png) | ![Sign-in, after](shots/02-sign-in-after.png) |

The error message now sits under the field instead of in a toast.
```

## Working folder

`<dir>` is `$(git rev-parse --path-format=absolute --git-common-dir)/pull-requests/<branch with / replaced by ->`. It sits inside `.git`, so drafts are never committed. It holds `body.md`, `shots/` and `preview.html`.

## Steps

1. **Find the base.** `node <this folder>/pr.mjs base` prints `<base>`: the default branch, or the parent of a stacked branch. A stacked pull request says so in Context and merges after its base.
2. **Read the work.** `git log origin/<base>..HEAD`, `git diff origin/<base>...HEAD --stat`, the files that matter, and the issue when there is one.
3. **Run the repo's own checks**, the commands its CI runs. Stop on red and tell the user what failed.
4. **Capture, only when something visible changed.** Call the Skill tool with "capture", with `<dir>/shots/` as the folder; a before and its after are taken at the same window size. Skip this step for a change nobody can see, and prove it under "How to test" with a command and its output.
5. **Write `<dir>/body.md`** from the template. Lay out the captures as in "Screenshots layout". Check it: `node <this folder>/pr-check.mjs <template file> --title "<title>" --body-file <dir>/body.md` prints nothing.
6. **Preview.** `node <this folder>/pr.mjs preview <dir> --title "<title>" --base <base>`, then open `<dir>/preview.html` in a browser or give its absolute path. Add one line on what the pull request contains, and ask: `Push and open the pull request? (yes / change something)`. Only an explicit yes ("yes", "ok", "go", "vas-y") counts, and only for this preview. Anything else is a change: apply it, preview again, wait again.
7. **After the ok, in this order:**
   1. `git push -u origin <branch>`.
   2. From `<dir>`, with one `--attach shots/<file>` per capture: `gh pr edit <branch> --title "<title>" --body-file body.md --attach ...` when `gh pr view <branch>` finds a pull request, else `gh pr create --base <base> --head <branch> --title "<title>" --body-file body.md --attach ...`. Then `gh pr view <branch> --json body -q .body | grep -nE '(\]\(|src=")(\./)?shots/'` prints nothing: no image path, Markdown or `<img>`, is left local.
   3. `node <this folder>/pr-wait.mjs <n>` waits for the checks and prints the failing lines. On a failure, fix it, push, and run it again.
   4. Reply with the pull request link.

Never merge, never push to someone else's branch, never commit `shots/` to any branch.

## Captures on GitHub

`--attach` (gh 2.99.0 or later, `gh --version`) uploads each file to GitHub and swaps its `shots/<file>` reference in the body for the uploaded URL. When gh is older, stop and ask the user to update it; never push captures to a branch instead.

- **Run gh from `<dir>`.** gh matches a reference to an attached file on its absolute path, so `shots/<file>` only resolves from the folder that holds `shots/`.
- **Markdown references only**: `![<caption>](shots/<file>)` or `[<text>](shots/<file>)`. An `<img src="shots/...">` tag stays a local path and renders broken.
- **Limits**: 10 MB per image, 100 MB per video, 50 files per command. Attach the rest with `gh pr edit <n> --attach shots/<file>`, without `--body-file`: gh rewrites the body the pull request already has.
- **Who can upload**: a user with write access to the repo, on github.com or a ghe.com tenant. A GitHub App installation token, including the one GitHub Actions gets, may be refused, and GitHub Enterprise Server has no attachments.
- **A failed upload** stops gh at that file, without trying the next ones, and gh exits non-zero. When no file went through, `gh pr create` creates nothing (`no pull request was created`): run it again. Once one file went through, the pull request exists with those files: run `gh pr edit <n> --attach shots/<file>` from `<dir>` with the missing files only, never `gh pr create` again.
