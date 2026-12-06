# Install the commit-msg hook

The hook makes every commit in the repo follow the format, whoever writes it. Its error message prints the format, so an agent that never read this skill learns it from the rejection.

The check lives in the repo itself, so it works for every clone and every agent: copy `commit-msg.mjs` from this folder to `scripts/commit-msg.mjs` in the repo. Then wire it with the hook tool the repo already uses:

| The repo has | Do |
|---|---|
| `.husky/` | Create `.husky/commit-msg` containing `node scripts/commit-msg.mjs "$1"`. |
| `lefthook.yml` | Add `commit-msg: { commands: { format: { run: node scripts/commit-msg.mjs {1} } } }`. |
| Neither | Create `.githooks/commit-msg` with `#!/bin/sh` and `node scripts/commit-msg.mjs "$1"`, make it executable, and run `git config core.hooksPath .githooks`. Tell the user that each clone needs that `git config` once, and offer to add it to the repo's setup script if there is one. |

Show the user the files you will add before writing them, and wait for an ok. Once installed, check it: a commit with the message `bad message` is rejected, and the format is printed.

These new files go in the next commit, made with the steps in `SKILL.md`.
