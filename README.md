<p align="center">
  <img src=".github/assets/banner.jpg" alt="skills" width="100%">
</p>

# Skills

The agent skills I use every day: a workflow from idea to pull request through Linear or GitHub Issues, plus the writing rules that keep agents from producing slop.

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

| Skill | What it does |
|---|---|
| [anti-slop](skills/anti-slop/SKILL.md) | Writing that doesn't read as AI-generated. |
| [setup-repo](skills/setup-repo/SKILL.md) | `/setup-repo`, once per repository: asks for the issue tracker, the writing language and the brainstorm folder, then writes them into `AGENTS.md` after your ok. |
| [translate-in-chat](skills/translate-in-chat/SKILL.md) | `/translate-in-chat fr <file>`: the file translated in the chat, the file itself untouched. |
| [handoff](skills/handoff/SKILL.md) | `/handoff [what comes next]`: a dated document in the temp folder from which a fresh agent picks up the work. |
| [no-comments](skills/no-comments/SKILL.md) | Strips useless comments from a diff and rewrites the code they were explaining so it reads on its own. |
| [correct](skills/correct/SKILL.md) | `/correct`: finds the mistakes agents keep repeating in a repo and turns each one into code, a type, a check or a test, proven on the past mistake and written after your ok. |
| [commit](skills/commit/SKILL.md) | `/commit`: a Conventional Commit, shown in full and committed only after your ok. A `commit-msg` hook holds every other commit to the same format. |
| [retro](skills/retro/SKILL.md) | `/retro`: what slowed the agent down in a session, turned into checks, instructions, skill edits and docs, applied only after your ok. |
| [to-project](skills/to-project/SKILL.md) | A feature or phase as a project in Linear or GitHub Issues, with its brief and milestones. |
| [research](skills/research/SKILL.md) | A question answered from primary sources by a subagent, in one Markdown report where every claim has its link and read date. |
| [to-issues](skills/to-issues/SKILL.md) | Splits a milestone into small issues in Linear or GitHub Issues, one pull request each. |
| [worker-brief](skills/worker-brief/SKILL.md) | What to put in the brief of a delegated agent so its diff comes back clean, and how to check it when it does. |
| [capture](skills/capture/SKILL.md) | Screenshots, or a video when asked, of a web, Android or iOS app, to prove a UI change. |
| [blast-radius](skills/blast-radius/SKILL.md) | What a small change can break: every caller and reader checked, and the one fact it is safe because of, proven with a run. |
| [pull-request](skills/pull-request/SKILL.md) | `/pull-request`: a pull request description with screenshots, previewed and approved before anything is pushed. A GitHub Actions check holds every other pull request to the same template. |
| [ci-fix](skills/ci-fix/SKILL.md) | Brings a pull request back to green CI: reproduces the first real error, fixes its cause without loosening any check, and stops when the failure isn't the pull request's. |
| [pr-review](skills/pr-review/SKILL.md) | Reviews a pull request or a branch on three separate axes (correctness, standards, spec), with each finding at its file and line and a ready-to-merge verdict. |
| [diagnose](skills/diagnose/SKILL.md) | Hard bugs and performance regressions: a command that goes red on the bug first, then the root cause fixed and a regression test. |
| [worker-model](skills/worker-model/SKILL.md) | Picks the model and effort for each subagent or worker from its task, on Claude or OpenAI models. |
| [tdd](skills/tdd/SKILL.md) | Test-driven development: one failing test, then the code that passes it, at seams you agreed to first. |
| [brainstorm](skills/brainstorm/SKILL.md) | `/brainstorm <feature>`: one question at a time until nothing is assumed, then a spec and tasks in `docs/brainstorm/<date>-<topic>/`, with mockups and a tracker project or issue when you want them. |
| [mockups](skills/mockups/SKILL.md) | HTML mockups that look like your app, from its own design, with a PNG of each screen. |

## Requirements

| Skill | Needs |
|---|---|
| capture | Chrome or Chromium for web, ffmpeg for any video, the Android SDK (`adb`) for Android, Xcode for iOS. |
| commit | Node 22+. |
| pull-request | `gh` signed in, Node 22+. |
| ci-fix | `gh` signed in. |

## License

MIT
