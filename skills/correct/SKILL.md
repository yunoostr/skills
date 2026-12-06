---
name: correct
description: Find the mistakes agents keep repeating in this repo and change the repo so each one can't happen again.
argument-hint: "[the mistake you just had to correct]"
disable-model-invocation: true
---

# Correct

The user keeps correcting agents for the same mistakes here. Change the repo so the next agent can't make them, even one that only opened the file it is editing and copied the nearest example. Another written rule is the last resort, and every change is shown first and written only after the user's ok.

## The ladder

Fix each **mistake class** (the same wrong move, made at least twice) at the highest level that works:

1. **Architecture.** One owner for each piece of state, one supported way to do each task. Make the internals impossible to import, generate the lists that were synced by hand, and delete the old way so nobody can copy it.
2. **Types.** The wrong value or state doesn't compile.
3. **Check.** A lint rule, git hook or CI step, whose error message names the fix.
4. **Test.** It fails when the behavior breaks, and survives a change to the internals.
5. **Words.** A line in the docs or the agent instructions, with the mistake as its example. Only for judgement calls, since nothing fails when an agent skips it.

A level works when it would have stopped every occurrence you found, for a cost that fits the damage. Say why each level above the one you picked doesn't.

An error message is what the next agent reads, so it carries the whole fix:

```
Before: Restricted import.
After:  `src/db/client.ts` is internal. Import `query` from `src/db/index.ts`.
```

## Steps

1. **Read what the repo already enforces**: `AGENTS.md` and `CLAUDE.md` (with the rule table, if there is one), lint and type configs, git hooks, CI workflows. A rule that is written down, enforced by nothing and broken since is a repeat: move it up the ladder. Done when you can name the command that checks the code here, locally and in CI.
2. **Collect the evidence.** The mistake the user passed to `/correct` counts as one occurrence, so look for the others too. Read:

   ```bash
   git log --oneline -200                      # fix after fix on the same files
   git log -i --grep='^revert' --oneline       # what had to be undone
   gh api 'repos/{owner}/{repo}/pulls/comments?sort=created&direction=desc&per_page=100' --jq '.[] | "\(.path): \(.body)"'
   gh api 'repos/{owner}/{repo}/issues/comments?sort=created&direction=desc&per_page=100' --jq '.[].body'
   git grep -niE 'workaround|hack|keep in sync|do not|must (also|always|never)|fixme'
   ```

   Open the diffs behind the promising lines, because a commit title rarely says what was wrong. Done when each class has two occurrences you can point to (a commit, a comment, a line). One occurrence is not a class yet.
3. **Show the classes**, most frequent first, and let the user pick:

   ```
   1. <the mistake, in one line>
      Seen: <commit, comment or file:line>, <the second one>
      Fix: <level>, <what changes>. Not higher: <why>
   ```

   With no one to ask, stop here: this list is the report.
4. **Fix one class at a time.** Show the change before writing it: the files, the code or diff, the error message, the row for the rule table. Write it after an explicit ok, and show it again if it has to differ.
   - A check runs from the command the repo already uses, so CI and a laptop run the same thing.
   - Fix the existing violations in the same change. When there are too many, make the check fail only on new ones.
   - An exception sits on the offending line with its reason, and the user approves each one.
5. **Prove it on a real past mistake.** Run the new check on a commit that contains it:

   ```bash
   dir=$(mktemp -d)
   git worktree add --detach "$dir" <commit with the mistake>
   # copy the new check and its config into "$dir", run it there
   git worktree remove --force "$dir"
   ```

   If the mistake never reached a commit, paste the quoted code back, run the check, then undo. For architecture or types, the proof is that the old code no longer compiles or resolves. Done when the check fails there for that reason, with the message you wrote, and passes on the current code. A check that stays green on the mistake goes back to step 4.
6. **Update the rule table** and tell the user to type `/commit`, so each class gets its own commit. Then take the next class.
7. **Report**: each class, its level, the proof (command and output), and the ones left open with why.

## The rule table

It lives in the repo's `AGENTS.md` (`CLAUDE.md` when that is the only one) and stays short: one line per rule, paired with what enforces it.

```markdown
## Rules and what enforces them

| Rule | Enforced by |
|---|---|
| Database access goes through `src/db/index.ts` | `no-restricted-imports` in `eslint.config.js` |
| Every migration has a rollback | `npm test` (`migrations.test.mjs`) |
| A new setting defaults to the old behavior | judgement, nothing checks it |
```

When a rule gets enforced, delete the paragraph elsewhere that asked for the same thing by hand. When the code it protects is gone, delete its row.
