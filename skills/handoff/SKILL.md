---
name: handoff
description: Write the current work into a dated document that a fresh agent can pick it up from.
argument-hint: "[what the next session is for]"
disable-model-invocation: true
---

# Handoff

Write one document from which an agent with none of this conversation can carry on the work. It holds what exists only in this conversation, and a **pointer** (a path or a URL) for everything already written down somewhere else.

What the user typed after `/handoff` is what the next session is for: put it in the goal, and keep what serves it. With nothing typed, the next session continues the current work.

## Steps

1. **Read the state again.** For every branch, pull request and issue the document will name, run the command that shows it now (`git status`, `git log`, `gh pr view <n>`, the tracker's tool) rather than recalling it. Done when each one has an output from this step.
2. **Write the file** in the system temp folder, outside the repo, from the template below:

   ```bash
   file="${TMPDIR:-/tmp}"; file="${file%/}/handoff-$(date +%Y-%m-%d-%H%M)-<topic>.md"
   (umask 077; : > "$file"); echo "$file"
   ```

   Done when the file exists with every section filled, or marked "None".
3. **Strip the secrets.** Keys, tokens, passwords, connection strings and personal data stay out; say where the next agent gets each one ("`DATABASE_URL`, in `.env.local`"). Search the file:

   ```bash
   grep -niE "key|token|secret|password|bearer|://[^ /]+:[^ /]+@|@[a-z0-9-]+\.[a-z]" <path>
   ```

   Done when every line it prints names a secret without holding its value.
4. **Reply** with the absolute path of the file, and this line for the user to paste into the new session: `Read <path> and carry on from its next step.`

## Pointers

Specs, brainstorm folders, plans, issues, pull requests, commits and diffs get a pointer and a few words on why to open it. Use full URLs and absolute paths, because the next agent may start in another folder.

Uncommitted work is the exception, since no commit or URL holds it: give the folder it sits in, the files, and what is half done in them.

## Template

```markdown
# Handoff: <the work, in a few words>

Written <YYYY-MM-DD HH:MM, with time zone>. Every claim below was true then and may not be now: check each branch, pull request and issue before you act on it.

## Goal
<What the work is for, and what the next session is for.>

## Done
- <what is finished, with its pointer, and how it was checked>

## Left
- <what remains, in order>

## Decisions
- <what was settled, and why, including what was tried and dropped>

## Next step
<One action, exact enough to run without asking: the command, or the file and the change. If it waits on the user's answer or ok, say which.>

## Pointers
- <path or URL>: <why open it>

## Skills to load
- <skill>: <when>. For one only the user can run, "ask the user to type /<name>".
```

An ok the user gave in this conversation, to push or to create something, stays in this conversation: record what was approved and done, and have the next agent ask again for anything new.
