---
name: brainstorm
description: Frame a feature one question at a time, write its spec and tasks, then offer mockups and a project or an issue in the tracker.
argument-hint: "<the feature, in your own words>"
disable-model-invocation: true
---

# Brainstorm

The user described a feature they want built. Interview them until nothing is left assumed, then write the spec and the tasks they approve, all into one folder that keeps the trace. Nothing gets built here: no product code, no scaffolding, and nothing created in a tracker without the user's ok at the step that does it.

## The folder

`docs/brainstorm/<YYYY-MM-DD>-<topic>/`, unless the project's `AGENTS.md` names another place. It is committed with the project: it is the record of what was decided and why.

| File | Written |
|---|---|
| `questions.md` | after every answer: the question, your recommendation, the user's answer |
| `spec.md` | once the interview is done, from the template below |
| `mockups/` | by the `mockups` skill, when the user wants mockups |
| `tasks/NN-<slug>.md` | once the spec is approved, one file per task |

## Steps

1. **Look before you ask.** Read what the request touches: `AGENTS.md`, the code and docs around it, and any folder in `docs/brainstorm/` on the same topic. If one exists, resume from its `questions.md` instead of starting over. Done when you can say how the relevant parts work today.
2. **Open the folder** and write the user's request, verbatim, at the top of `questions.md`.
3. **Grill, one question at a time.** Map the feature as a **design tree**: every decision branches into the decisions that hang off it. The **frontier** is every decision whose prerequisites are settled. Ask one question from the frontier, the one whose answer changes the most, with your recommended answer, worded so that "yes" accepts it:

   ```
   **Q1. <title>**: <the question, with the choices when they can be named>

   Recommended: <your answer, and why>
   ```

   As soon as the user answers, append the question, your recommendation and their answer to `questions.md`, before anything else. Then recompute the frontier and ask the next question. A message holds one question, never a list.

   Facts are your job: when a question needs one (how the code works, what an API returns), look it up, with a subagent in a fresh context window for anything long, and never ask the user. Decisions are theirs.

   Cover the ground a builder will need, without reading it out as a list: why and for whom, what success looks like, goals and non-goals, what exists today, every screen or endpoint and its states (empty, loading, error, offline, denied), the data and where it comes from, limits and edge cases. Done when the frontier is empty and the user agrees you share the same picture.
4. **Write `spec.md`** from the template below and wait for an explicit ok. Any later change goes through `questions.md` first, then the spec.
5. **Mockups, right after the spec, when it has screens.** Before any split, ask in a message of its own: "Do you want to work the mockups before we split the work?" On yes, call the Skill tool with "mockups", with `<folder>/mockups/` as its folder, and fold any decision made while reviewing them back into `questions.md` and `spec.md`. When `mockups` hands over, the brainstorm is not done: go on with step 6. On no, or when nothing is visible, go on as well.
6. **Write the tasks.** Split the spec into **tracer bullets**: thin slices through every layer, each shippable in one pull request and testable on its own, numbered in dependency order, each pointing to its mockups when there are some. Show the list (title, what it delivers, blocked by) and wait for an ok, then write one file per task from the template below.
7. **The tracker.** Ask in a message of its own: "How do you want this in the tracker? 1) a project, with its milestones and one issue per task, 2) a single issue, 3) nothing for now." Then:
   - **1)** call the Skill tool with "to-project", with `spec.md` as the brief and the PNGs in `mockups/shots/` as its screens, then call the Skill tool with "to-issues", with the files in `tasks/` as the proposed split;
   - **2)** call the Skill tool with "to-issues" to write one issue from `spec.md`, with the mockups attached and the tasks as its checklist;
   - **3)** go to step 8.

   Each skill shows its draft and waits for the user's ok before creating anything.
8. **Hand over**: the folder path, what it holds, and what was created in the tracker. Tell the user to run `/commit` to keep the folder.

## spec.md

```markdown
# <Feature>

## Why
<The problem, for whom, and what success looks like.>

## Goals
- <what must be true when it ships>

## Non-goals
- <what this deliberately leaves out>

## Behavior
### <Screen, endpoint or element>
- <precise behavior, every state included, UI copy word for word in quotes>

## Data and constraints
- <where the data comes from, limits, performance, security, platforms>

## Decisions
- <what was settled, with its question in questions.md (Q4)>

## Left to the builder
- <what you chose not to settle, and why it is safe to leave>
```

## tasks/NN-slug.md

```markdown
# NN: <title>

**What it delivers:** <the end-to-end behavior, from the user's side>

**Blocked by:** <task numbers, or "nothing">

**Spec:** <the sections of spec.md it implements>

- [ ] <acceptance criterion, checkable while testing>
```

Write every file in the language of the conversation, headings included, and call the Skill tool with "anti-slop" for its wording.
