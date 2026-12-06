---
name: to-project
description: Turns a feature or a development phase into a project in the issue tracker (Linear or GitHub Issues), with its brief and its milestones. Use when someone wants to create a project, put a PRD, spec or plan into the tracker, or split a feature into milestones.
---

# To project

**One project = one feature or one development phase.** The project holds the brief, its milestones are the steps, and the issues come after, with the `to-issues` skill. `example-project.md`, next to this file, is the level of detail expected: read it before writing.

## Tracker

Read the project's `AGENTS.md` or `CLAUDE.md` for its issue tracker: the tool, and for Linear the workspace, team and project template. Act only there. If nothing is written, ask which tracker to use, then offer to add a short section to `AGENTS.md`:

```markdown
## Issue tracker

Linear, workspace `<workspace>`, team `<KEY>`, project template `<name>`, issue template `<name>`. Issues are written in <language>.
```

Then read `linear.md` or `github.md` in this folder for how to create things there. Content is written in the language that section names, English when it names none.

## Steps

1. **Start from what you're given.** Two lines, a spec, a plan or a design: pull out everything that already fills the skeleton below.
2. **Ask for what's missing, one question at a time**: the goal (the problem, for whom), what the user must be able to do, what must be true at the end, then the split into milestones. A small project can have one milestone or none. Skip anything already answered.
3. **Look for duplicates** among the tracker's existing projects. If a similar one exists, show it and ask whether to go on.
4. **Show the full draft**: name, one-line summary, content, and every milestone with its description. Create nothing before an explicit ok, unless the user already approved this exact split earlier in the conversation.
5. **Create** the project, then each milestone, as the tracker's file says.
6. **Reply** with the project's link and its milestones, then offer `to-issues` for the first milestone.

## Project skeleton

```markdown
## Goal
<What this project delivers and why, in two or three sentences.>

## What we expect
**<Element or screen>**
- <precise behavior>

## Screens
<Only when designs exist: one line, then the images or links.>

## Acceptance criteria
- [ ] <checkable outcome>

## Out of scope
- <what is left out, and where it goes if it is planned elsewhere>

## Depends on
- <projects that must land first>
```

## Milestone skeleton

```markdown
## Context
<Where we are, why this step now.>

## What we want to do
<A few sentences.>

## In scope
- <what is included>

## Out of scope
- <what is not>

## Watch out for
- <risks, dependencies, decisions about the split>
```

## Style

- Call the Skill tool with "anti-slop" for every line.
- Names that mean something: "M1: ClickHouse connection", not "Phase 1".
- A section with nothing in it keeps its heading and an empty bullet, except Screens, which goes when there are no designs.
