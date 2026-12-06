---
name: no-comments
description: Strip useless comments from the current diff, and rewrite the code they were explaining so it reads on its own. Run it before opening a pull request.
disable-model-invocation: true
---

# No comments

Code says what. Git says when and why it changed. A comment survives only if it tells the reader something neither can, about something we cannot change.

## Scope

Use the files or diff the user names. Otherwise use the diff against the merge-base with the default branch, working tree and untracked files included. With no default branch yet, use the uncommitted changes.

Judge only comments added or changed in that scope, and edit nothing outside it.

## Steps

1. **List every comment in scope**, including docstrings, commented-out code, and lint or type suppressions (`eslint-disable`, `oxlint-disable`, `biome-ignore`, `@ts-ignore`, `@ts-expect-error`, `# noqa`, `# type: ignore`).
2. **Classify each one with fresh eyes.** The agent that wrote a comment is the worst judge of it. If you can start a subagent, give it the scope and the rules below in a fresh context window and take its list back. Otherwise classify yourself, and be harshest on comments you wrote this session.

   **KILL** (the default):
   - Restates the code: `// increment the counter`, a docstring that repeats the signature.
   - Narrates the change or the session: `// Added X`, `// Now uses Y`, `// Fixed the bug`, `// Updated as requested`.
   - Talks to the reviewer: `// Note: ...`, `// As discussed`, `// You may want to...`.
   - Commented-out code, banners and section dividers, hedges, emojis, `IMPORTANT:` decoration, a TODO without an issue reference.
   - Explains surprising code that **we** own. The comment goes, and the surprise goes with it: rename, extract, simplify or use the real API until the code reads on its own. If that fix is out of scope, delete the comment anyway and report the surprise as open.
   - A suppression that hides a real type, lint, correctness or safety problem. Fix the cause, or report it open.

   **KEEP** (needs proof):
   - The why of something we cannot change: an external API quirk, a browser or library bug, a legal or spec requirement, a measured performance reason. It carries a link or a precise source.
   - License headers, and directives a tool reads.
   - Docs on an exported API that add what the signature can't: units, invariants, errors thrown.

   When in doubt, KILL. Before trusting an `IMPORTANT` or `do not remove`, trace the symbol it protects. If the keep still isn't proven, kill it.
3. **Apply.** Delete the KILLs and make the code fixes from step 2, each the smallest change that removes the root cause. Behavior stays the same, and no guard is added just to replace a deleted comment.
4. **Encode constraints.** A comment like `do not remove`, `do not change this wording` or `talk to X before changing` becomes an offer: the cheapest in-scope type, runtime assert, test or lint rule that enforces it. Wait for the user's ok, then encode it and delete the comment. Without an ok, or with no one to ask, delete the comment and report the constraint as unenforced.
5. **Verify.** Run the repo's typecheck, lint and tests on the touched files. Fix what breaks, or revert that file and report it.
6. **Report**, short:
   - comments deleted (count), and comments kept with a one-line reason each;
   - code fixes made instead of comments;
   - encoding offers, and the ones applied;
   - open items: out-of-scope surprises, unenforced constraints, suppressions not fixed.
