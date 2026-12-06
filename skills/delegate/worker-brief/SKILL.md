---
name: worker-brief
description: Brief for a delegated agent, covering one result, the files it may touch, the check that proves it is done, the rules it can't see and how to report, then a review of the diff it returns. Use when you hand a sub-task to a subagent, a worker or a background run, or when delegated work comes back.
---

# Worker brief

The agent you delegate to gets none of your conversation, your memory or your loaded skills, so the **brief** is all it knows. Write it so that someone holding only the brief and the repo could do the work, and treat what comes back as unreviewed until you have read it.

## Steps

1. **Cut to one result.** Two results are two briefs, and agents running in parallel get file lists that don't overlap. Done when the result fits in one sentence with no "and".
2. **Gather what the agent can't see**: the decisions taken in this conversation, what the user ruled out, and each rule that applies to the files it will touch, from `AGENTS.md`, `CLAUDE.md`, your skills and your memory. Paste the rule's text, because "follow our conventions" or a skill's name tells it nothing. A file it can open in its own checkout can go by path.
3. **Write the brief** with the headings below. Done when every heading is filled and the check is a command you have run yourself, or an observation precise enough that two people would agree on pass or fail.
4. **Pick the model.** Call the Skill tool with "worker-model".
5. **Note the starting point** (`git rev-parse HEAD` and `git status --short` where the agent will work), then start it with the brief as its prompt.
6. **Read the whole diff** when it comes back: every hunk against the starting commit, and every new file in `git status --short`. The agent's report says what it meant to do; the diff says what it did. Run the check yourself.
7. **Accept or send it back.** Accept when the check passes, every changed file is on the list and you can explain every hunk. Otherwise write a new brief that quotes the failing output or the hunk, and run it through step 4 again.

## The brief

A one-line kickoff such as "Fix the date bug in the export" leaves the agent to guess the files, the finish line and the rules. The same task, briefed:

```markdown
## Result
The CSV export writes dates in the user's time zone instead of UTC.

## Files
You may edit `src/export/csv.ts` and `src/export/csv.test.ts`. Read anything.
If the fix needs another file, stop and report which one and why.

## Done when
`npm test -- csv` passes, with a new test that fails on today's code:
a user in Asia/Tokyo exporting an order placed at 23:00 UTC gets the next day.

## Decided
- The time zone comes from `user.timeZone`, which is always set.
- No new date library: use `Intl.DateTimeFormat`.

## Out of scope
The PDF export has the same bug. Leave it.

## Rules
- Tabs, no default exports.
- Write no comment that repeats the code.
- Do not commit, push or open anything.

## Report
The files you changed, the last lines of the test run, and anything you noticed but left alone.
If you are stuck, or the brief contradicts the code, stop and say what you found
instead of guessing or widening the task.
```

The values above belong to that example. Yours come from the project you are in.

- **Files**: the list is closed. For a task that only reads, write "edit nothing" and say what to return and how long it may be.
- **Done when**: a check the agent can run and fail. "Works correctly" is not one.
- **Outward actions**: a commit, a push, an issue or a pull request goes in the brief only when the user has approved that exact action; otherwise the brief forbids it.
