<p align="center">
  <img src=".github/assets/banner.jpg" alt="skills" width="100%">
</p>

# Skills

The skills that survived my tests: from a two-line idea to a merged pull request, without the slop. Each one is a workflow I kept after trying it on real work with coding agents, from framing a feature through Linear or GitHub Issues to a reviewed pull request, plus the writing rules every agent follows along the way.

## Install

Claude Code:

```bash
/plugin marketplace add yunoostr/skills
/plugin install yunoostr-skills@yunoostr
```

Any other agent (Cursor, Codex, OpenCode, Gemini CLI...):

```bash
npx skills@latest add yunoostr/skills
```

## Skills

A feature usually goes through them in this order: `/setup-repo` once, `/brainstorm` to frame it (with `mockups`, then `to-project` and `to-issues`), `tdd` or `diagnose` to build it, `/commit` and `/pull-request` to ship it, `pr-review` and `ci-fix` until it is ready to merge. The **Runs** column says who starts each skill: some only run when you type them, the others are also picked up by the agent when the task fits.

### Set up a repository

| Skill | Runs | What it does |
|---|---|---|
| [setup-repo](skills/setup/setup-repo/SKILL.md) | you type it | `/setup-repo`, once per repository: asks for the issue tracker, the writing language and the brainstorm folder, then writes them into `AGENTS.md` after your ok. |

### Plan

| Skill | Runs | What it does |
|---|---|---|
| [brainstorm](skills/plan/brainstorm/SKILL.md) | you type it | `/brainstorm <feature>`: one question at a time until nothing is assumed, then a spec and tasks in `docs/brainstorm/<date>-<topic>/`, with mockups and a tracker project or issue when you want them. |
| [mockups](skills/plan/mockups/SKILL.md) | the agent, or you | HTML mockups that look like your app, from its own design, with a PNG of each screen. |
| [to-project](skills/plan/to-project/SKILL.md) | the agent, or you | A feature or phase as a project in Linear or GitHub Issues, with its brief and milestones. |
| [to-issues](skills/plan/to-issues/SKILL.md) | the agent, or you | Splits a milestone into small issues in Linear or GitHub Issues, one pull request each. |
| [research](skills/plan/research/SKILL.md) | the agent, or you | A question answered from primary sources by a subagent, in one Markdown report where every claim has its link and read date. |

### Build

| Skill | Runs | What it does |
|---|---|---|
| [tdd](skills/build/tdd/SKILL.md) | the agent, or you | Test-driven development: one failing test, then the code that passes it, at seams you agreed to first. |
| [diagnose](skills/build/diagnose/SKILL.md) | the agent, or you | Hard bugs and performance regressions: a command that goes red on the bug first, then the root cause fixed and a regression test. |
| [blast-radius](skills/build/blast-radius/SKILL.md) | the agent, or you | What a small change can break: every caller and reader checked, and the one fact it is safe because of, proven with a run. |
| [capture](skills/build/capture/SKILL.md) | the agent, or you | Screenshots, or a video when asked, of a web, Android or iOS app, to prove a UI change. |

### Delegate

| Skill | Runs | What it does |
|---|---|---|
| [worker-brief](skills/delegate/worker-brief/SKILL.md) | the agent, or you | What to put in the brief of a delegated agent so its diff comes back clean, and how to check it when it does. |
| [worker-model](skills/delegate/worker-model/SKILL.md) | the agent, or you | Picks the model and effort for each subagent or worker from its task, on Claude or OpenAI models. |
| [handoff](skills/delegate/handoff/SKILL.md) | you type it | `/handoff [what comes next]`: a dated document in the temp folder from which a fresh agent picks up the work. |

### Ship

| Skill | Runs | What it does |
|---|---|---|
| [no-comments](skills/ship/no-comments/SKILL.md) | you type it | Strips useless comments from a diff and rewrites the code they were explaining so it reads on its own. |
| [commit](skills/ship/commit/SKILL.md) | you type it | `/commit`: a Conventional Commit, shown in full and committed only after your ok. A `commit-msg` hook holds every other commit to the same format. |
| [pull-request](skills/ship/pull-request/SKILL.md) | you type it | `/pull-request`: a pull request description with screenshots, previewed and approved before anything is pushed. A GitHub Actions check holds every other pull request to the same template. |
| [pr-review](skills/ship/pr-review/SKILL.md) | the agent, or you | Reviews a pull request or a branch on three separate axes (correctness, standards, spec), with each finding at its file and line and a ready-to-merge verdict. |
| [ci-fix](skills/ship/ci-fix/SKILL.md) | the agent, or you | Brings a pull request back to green CI: reproduces the first real error, fixes its cause without loosening any check, and stops when the failure isn't the pull request's. |

### Write

| Skill | Runs | What it does |
|---|---|---|
| [anti-slop](skills/write/anti-slop/SKILL.md) | the agent, or you | Writing that doesn't read as AI-generated. |
| [translate-in-chat](skills/write/translate-in-chat/SKILL.md) | you type it | `/translate-in-chat fr <file>`: the file translated in the chat, the file itself untouched. |

### Improve the setup

| Skill | Runs | What it does |
|---|---|---|
| [retro](skills/improve/retro/SKILL.md) | you type it | `/retro`: what slowed the agent down in a session, turned into checks, instructions, skill edits and docs, applied only after your ok. |
| [correct](skills/improve/correct/SKILL.md) | you type it | `/correct`: finds the mistakes agents keep repeating in a repo and turns each one into code, a type, a check or a test, proven on the past mistake and written after your ok. |

## Requirements

| Skill | Needs |
|---|---|
| capture | Chrome or Chromium for web, ffmpeg for any video, the Android SDK (`adb`) for Android, Xcode for iOS. |
| ci-fix | `gh` signed in. |
| commit | Node 22+. |
| pull-request | `gh` 2.99.0+ signed in, Node 22+. |
| to-project, to-issues | The Linear MCP server for Linear, or `gh` signed in for GitHub Issues. |

## License

MIT
