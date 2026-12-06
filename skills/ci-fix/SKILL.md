---
name: ci-fix
description: "Brings a pull request back to green CI: reads the failing checks, reproduces the first real error locally, fixes its cause and waits for the new run. Use when a pull request's checks fail, or when someone asks to get a pull request or a branch passing."
---

# CI fix

Drive one pull request to green by fixing what breaks it. The **check** stays as strict as you found it: skipping, disabling or loosening a test, a lint rule, a type setting, a threshold or a workflow step is not a fix, and neither is `--no-verify`. When the check itself looks wrong, say why and let the user decide.

## Steps

1. **Get on the branch.** `gh pr view <n> --json number,url,author,headRefName,baseRefName` (without `<n>`, the current branch's pull request), then `gh pr checkout <n>`. Done when `git rev-parse HEAD` matches `gh pr view <n> --json headRefOid`.
2. **Read the failures.** `gh pr checks <n> --json name,bucket,workflow,link`. For each failed check, the run id is the number after `/actions/runs/` in its link: `gh run view <run> --log-failed`. A check hosted outside GitHub Actions has only its link: read it there, or ask the user for the log.
3. **Find the first real error.** Read each failed log from the top. The first error that names a cause (an assertion, a compiler message, a missing file) is the one; what follows is often **cascade**, and `Process completed with exit code 1` only says that something above failed. Done when you can quote the lines.
4. **Rule out outside causes.** The failure is **outside** the pull request when the same error shows on the base branch (`gh run list --branch <base> --workflow <workflow>`, then read that run's log), or when the infrastructure broke before the code ran: a lost runner, a registry or network error, an expired or missing secret. Then stop and report.
5. **Reproduce it** with the command CI runs, copied from the workflow file with its environment variables and tool versions. Done when the same error prints locally. When it doesn't, compare what differs (versions, OS, a clean install, the merge with the base) before changing any code.
6. **Fix the root cause**, the smallest change that makes the reproduced command pass. Run the workflow's other commands too, since the failing step hid every step after it. Done when they all pass locally.
7. **Show it, then push.** Post the diff, the commit message (in the repo's format, from its `AGENTS.md` or `CLAUDE.md`) and the branch, with the author's name when the pull request isn't the user's, and ask: `Commit and push? (yes / change something)`. Only an explicit yes counts, and only for this diff. Skip the wait only when the user already asked, in so many words, to push the fixes without asking. Stage by name, commit, `git push`.
8. **Wait for the new run.** `gh run list --commit $(git rev-parse HEAD)` until the runs show up, then `gh run watch <run> --exit-status` for each, then `gh pr checks <n>`. All passing: report. Anything failing: back to step 2.

## When to stop

- **Two attempts** on the same error: it came back after your second pushed fix. A different error is progress and starts its own count.
- The failure is **outside** the pull request. Leave the branch as it is: a broken base or flaky infrastructure gets reported, with the `gh run rerun <run> --failed` command when a rerun could clear it.

## Guardrails

Merging belongs to the user. Push with a plain `git push`, never a force-push: when it is rejected, fetch, rebase your own unpushed commit on the remote branch, and run step 6 again.

## Report

```markdown
<PR link>: <green | stopped>

- `<check>`: <the first real error>. Fixed in `<sha>`: <the cause>.

Stopped because: <two attempts on the same error | broken base | infrastructure>
<the log lines that show it, and what you tried or what would unblock it>
```

Leave out the "Stopped because" part when the checks are green.
