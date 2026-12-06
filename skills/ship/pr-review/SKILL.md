---
name: pr-review
description: Reviews a pull request or a branch diff on three separate axes (correctness, the repo's standards, the spec) and reports each finding with its file and line, then says whether it is ready to merge. Use when someone asks to review a pull request, a branch or work in progress, or when finished work needs a review before it is called ready.
---

# PR review

Review a change the way a careful teammate would, on three axes kept apart: **correctness**, **standards** and **spec**. A change can pass one and fail another, and a single list lets one axis hide the others. Report only: change no code, and post nothing on the pull request unless the user asks.

## Steps

1. **Pin the scope.** A pull request the user names: `gh pr diff <n>`, plus `gh pr view <n>` for its title, description and base. Otherwise the current branch against the merge-base with the default branch, working tree and untracked files included (`git diff --merge-base <base>`, `git ls-files --others --exclude-standard`). Stop here, before starting anyone, when the diff is empty or the ref does not resolve.
2. **Find the spec**: the issue named in the branch, the commits or the pull request (read it with the tracker's tool), a path the user gave, or a `docs/brainstorm/<...>/spec.md` matching the work. No spec: the spec reviewer is skipped, and the report says so.
3. **Find the standards**: `AGENTS.md`, `CLAUDE.md`, `CONTRIBUTING.md`, lint and type configs, and any doc on how code is written here.
4. **Start three reviewers in parallel**, each a subagent with a fresh context window, so that none reads the others' findings. Call the Skill tool with "worker-model" to pick their model from the size of the diff. Give each the scope commands, the commit list and its own brief below, and ask for at most 400 words.
5. **Check before reporting.** Read the code behind each finding. Rerun every command a reviewer used as proof, and keep the finding only when the output shows it. Drop a finding that the code around it disproves, and merge findings that share one root cause.
6. **Report**, in the template below.

## The three briefs

**Correctness.** Read the whole diff, then the code around each change that matters: callers, tests, files it touches indirectly. Look for behavior changes another module or a user would notice (a new default, a removed branch, a different error or order, a renamed setting), edge cases (empty or missing input, a second call, a retry, a timeout, concurrent calls, a very large input), a new branch or a fixed bug with no test that would fail without the change, risky edits (migrations, deletions, permission checks, anything run at startup, shared state, public APIs and wire formats), and leftovers (debug logs, commented-out code, TODOs hiding a real gap). Prove each bug with a run where you can: a failing test, a script, a command and its output. When you can't, say how sure you are. Style and naming only when they hide a bug.

**Standards.** Check the diff against the standards files you are given, citing the file and the rule for each breach. Then read `smells.md` (in this skill's folder) and name any smell you spot, quoting the hunk. A smell is always a judgement call, and a written rule of the repo overrides it. Skip anything a linter or type checker in the repo already enforces.

**Spec.** Compare the diff with the spec you are given. Report what the spec asked for that is missing or partial, what the diff does that was not asked for, and what looks implemented but wrong. Quote the spec line for each finding.

## Report

```markdown
## Correctness
- `<file>:<line>`: <what breaks, for whom, when>. <Proved by `<command>` | Not proved, <how sure>.>

## Standards
- `<file>:<line>`: <the rule or smell, and the fix>.

## Spec
- <the spec line>: <missing, not asked for, or wrong, and where>.

<Ready to merge. | Before merging: <the findings that must change first>.>
```

Most severe first within each axis. An empty axis says "Nothing found." Three real findings beat ten guesses.
