---
name: setup-repo
description: Ask for a repository's skill settings once, then write them into AGENTS.md after your ok.
disable-model-invocation: true
---

# Set up a repository

The user typed `/setup-repo`: collect the project values the other skills read from `AGENTS.md`, and write them there once. Look up whatever the repository can tell you before you ask, and write nothing until the user has said ok to the exact text.

## Settings

| Setting | Read by | Where to look | Recommend |
|---|---|---|---|
| Issue tracker | `to-project`, `to-issues` | `git remote get-url origin`; issue IDs such as `LIB-12` in `git log` and `git branch -a`; `CONTRIBUTING.md` | Linear when those IDs or the docs point to it, else GitHub Issues |
| Linear workspace, team, project and issue templates | `to-project`, `to-issues` | the Linear MCP server (`list_teams`, `list_templates`) when connected | the team whose key matches the IDs |
| Language of issues and pull requests | `to-project`, `to-issues`, `pull-request` | the pull request template (`git ls-files \| grep -i pull_request_template`), `gh issue list` and `gh pr list` with `--state all --json title,body`, `CONTRIBUTING.md` | what they are written in today, else English |
| Brainstorm folder | `brainstorm` | `docs/`, for specs or design notes already kept somewhere | that place, else `docs/brainstorm/` |

`pull-request` writes in the language of the repo's pull request template, and its default template is English. When the answer for pull requests differs from the template's language, say that the template needs translating too.

## Steps

1. **Look.** Read `AGENTS.md`, `CLAUDE.md` and every place in the table. A setting that is already written there is settled: quote it back instead of asking. Done when you can give each setting a recommended answer and say what it rests on.
2. **Ask in rounds**, one per message, in the table's order, and wait for each answer. Word the recommendation so that "yes" accepts it:

   ```
   **Issue tracker**: Linear or GitHub Issues?

   Recommended: Linear, because your last commits end with `Refs LIB-<n>`.
   ```

   The Linear round happens only for Linear. A user who tracks work somewhere else, or nowhere, gets no `## Issue tracker` section: say that `to-project` and `to-issues` handle Linear and GitHub Issues only. Done when each setting has an answer.
3. **Show the exact text** you will write, with the file it goes into, and ask `Write it? (yes / change something)`:

   ```markdown
   ## Issue tracker

   Linear, workspace `acme`, team `LIB`, project template `Feature`, issue template `Task`. Issues are written in French.

   ## Pull requests and specs

   Pull requests are written in English. Brainstorm folders go in `docs/brainstorm/`.
   ```

   For GitHub Issues the first section reads "GitHub Issues on `<owner>/<repo>`. Issues are written in <language>." Leave out a template the team doesn't have.

   Only an explicit yes ("yes", "ok", "go", "vas-y") counts. Anything else: apply the change and show the text again.
4. **Write it.** See "Which file" below. Done when each file holds the approved text and `git status` shows no other change of yours.
5. **Hand over.** Tell the user to type `/commit` once, then `/pull-request` once: the first offers to install the `commit-msg` hook and the second the `pr-check` workflow, which hold every other agent to the same formats.

## Which file

- The sections go in `AGENTS.md`, created if missing. A section that already exists, there or in `CLAUDE.md`, is edited where it is, keeping the lines you didn't ask about.
- Some agents read only `CLAUDE.md`. Unless it already links to `AGENTS.md` or holds an `@AGENTS.md` line, add that line (creating the file if needed), and show it in step 3 with the rest.
