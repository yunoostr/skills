---
name: to-issues
description: Splits a project or a milestone into small issues in the issue tracker (Linear or GitHub Issues), each with a risk label and its dependencies, one pull request per issue. Use when someone wants to split a project or milestone, create its issues or tickets, write a single issue, or decide how risky an issue is.
---

# To issues

**One issue = one small piece of a project, shipped in one pull request.** `example-issue.md`, next to this file, is the level of detail expected: read it before writing.

## Tracker

Read the project's `AGENTS.md` or `CLAUDE.md` for its issue tracker: the tool, and for Linear the workspace, team and issue template. Act only there. If nothing is written, ask which tracker to use, and offer to add an `## Issue tracker` section to `AGENTS.md` saying so.

Then read `linear.md` or `github.md` in this folder for how to create things there. Issues are written in the language that section names, English when it names none.

## Labels

Every issue gets exactly one **risk** label. Add the `needs-video` label when the pull request must prove the change with a video. When the tracker also has label groups for type or scope (`Feature`, `Bug`, `Frontend`, `Backend`), add one of each, without inventing new groups.

Risk is about what goes wrong if the change is subtly broken and nobody notices before production. The project's `AGENTS.md` can say what each level allows, such as which pull requests merge without a human.

- **`risk:low`**: isolated and trivial to revert. Docs, copy, styling, an isolated UI component with no data behind it, tests, dev-only tooling, refactors fully covered by tests. Nothing touches data, auth, security, permissions, money, native or build config, CI, or a contract other code depends on.
- **`risk:medium`**: user-facing behavior in the app's own code that one pull request can undo. A new screen or flow, navigation and app state, a new dependency, a refactor across modules, local notifications, client-side reads of existing data.
- **`risk:high`**: hard to undo or touches trust. Database schema and migrations, row-level security and permissions, auth and sessions, personal or health data, payments, data deletion, anything time-critical such as alarms, native modules and build or signing config, CI/CD and releases, store submissions, public API contracts.

When in doubt, take the level above.

**`needs-video`** goes only on `risk:medium` or `risk:high`, when at least one acceptance criterion can only be checked by watching something happen over time: an animation or transition, a continuous gesture, a timer, a sound or fade that starts and stops, background or lock-screen behavior, or a sequence of screens whose order is the point. Still images prove everything else: a static screen and its states, a form before and after, any backend change.

## Steps

1. **Find the project, and the milestone if it uses them.** If either is missing, ask. Never make one up.
2. **Read the context**: the project's brief, the milestone's description, the designs it points to, then the issues already in it. Never recreate an existing issue.
3. **Propose a split.** When a `docs/brainstorm/` folder already holds `tasks/` for this work, start from those tasks. For each issue: title, risk, `needs-video` or not, blocked by. Each one ships on its own and can be tested through its acceptance criteria. Split an issue that mixes a risky part (schema, auth, native config) with a safe one, so the safe part stays low risk. Anything out of scope stays out.
4. **Write each issue** with the skeleton below, show them all, and wait for an explicit ok. Skip the wait only when the user already asked, in so many words, to split and create this project.
5. **Create them in dependency order**, blockers first, with their labels and their blocked-by links to the issues already created, as the tracker's file says.
6. **Reply** with each issue's identifier, risk, `needs-video` or not, and blockers, and say which ones can start now.

## Issue skeleton

````markdown
## TL;DR
<2-3 sentences: what the user will be able to do, what this issue adds, what the next issue brings.>

## Requirements
### <Element 1>
- <precise behavior>

## Flow
```mermaid
sequenceDiagram
  actor U as <User>
  participant A as App
  U->>A: <action>
  A-->>U: <visible response>
```

## Acceptance criteria
- [ ] <observable, checkable behavior>

## Decisions
- Risk: <low|medium|high>, <reason in one line>.
- Proof: <screenshots | video (needs-video label), what it shows | a command and its output>.
- <what was settled, and where: project, milestone, discussion, pull request>
````

## Writing rules

- **TL;DR** says for whom, what this issue adds, and what it leaves to the next one.
- **Requirements** are grouped by element (a button, a dialog, an endpoint, a table) and describe precise behaviors, states included: disabled, empty, error, offline, permission denied.
- **UI copy** is written word for word, in quotes. A backend issue gives the exact contracts instead (route, fields, error codes, table and column names) in backticks.
- **Flow** is a sequence diagram when there is an exchange, between user and app or between services. Otherwise the whole section goes, heading included.
- **Acceptance criteria**: one per observable behavior, phrased so it can be ticked while testing, edge cases included ("Cancel changes nothing").
- Call the Skill tool with "anti-slop" for every line, and use the same word for the same thing from start to finish.
