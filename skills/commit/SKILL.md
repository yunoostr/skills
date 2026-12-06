---
name: commit
description: Write a Conventional Commit, show it in full, and commit only after your ok.
argument-hint: "[issue ID, e.g. MIRA-17]"
disable-model-invocation: true
---

# Commit

The user typed `/commit`: build the commit, show it exactly as it will be made, and run `git commit` only after their explicit ok.

Agents that commit without this skill are held to the same format by the repo's `commit-msg` hook, which runs `commit-msg.mjs` from this folder. If the repo has no such hook, read `install-hook.md` and offer to install it before step 1.

## Format

```
<type>(<optional scope>): <what changes>

<optional body: why, in one to three short lines>

Refs <ISSUE-ID>
```

- `type` is one of `feat`, `fix`, `refactor`, `perf`, `docs`, `test`, `ci`, `chore`. Add `!` after it for a breaking change.
- The first line is imperative and in English, 72 characters at most, with no final period.
- The body is plain text. Call the Skill tool with "anti-slop" for its wording.
- `Refs` names the issue the work belongs to: the ID the user passed to `/commit` first, otherwise the one in the branch name or the conversation. Leave it out when there is none.
- The message credits no AI tool: no `Co-Authored-By: Claude`, no "Generated with".

## Steps

1. **Pick the files.** Run `git status` and `git diff --stat`, staged and unstaged, and keep only the files that belong to this change. Stage them by name.
2. **Leave secrets out.** Unstage `.env*` files (except `.env.example`), keys, tokens, credentials and large binaries, and tell the user about each one.
3. **Write the message** in the format above, then check it: `node <this folder>/commit-msg.mjs <file with the message>` prints nothing.
4. **Show it and wait.** Post:

   ```
   Branch: <branch>
   Files:
     <path>  (+<added> -<removed>)
   Message:
     <the full message>

   Commit? (yes / edit message / change files)
   ```

   Only an explicit yes ("yes", "ok", "go", "vas-y") counts, and only for this exact commit. Anything else: apply the change asked for and show the commit again.
5. **Commit** with `git commit -F <file with the message>`, then show `git log --oneline -1`.

Committing is the whole job. Pushing waits until the user asks for it in so many words, and `--no-verify`, `--amend` on a pushed commit or any history rewrite are out of bounds.
