# Install the pr-check workflow

The workflow makes every pull request in the repo follow the template, whoever opens it. Its log prints the expected title and the template's headings, so an agent that never read this skill learns them from the red check.

Copy these files from this folder into the repo:

| From | To |
|---|---|
| `pr-check.mjs` | `.github/scripts/pr-check.mjs` |
| `pr-check.yml` | `.github/workflows/pr-check.yml` |
| `template.md` | `.github/pull_request_template.md`, only when the repo has no pull request template yet |

When the repo already has a template, keep it: `pr-check.mjs` reads its `## ` headings, and a heading marked `<!-- optional -->` may be left out of a pull request.

Show the user the files you will add before writing them, and wait for an ok. Once installed, check it locally: `node .github/scripts/pr-check.mjs .github/pull_request_template.md --title "bad title" --body-file .github/pull_request_template.md` exits 1 and prints the expected format.

These new files go in the next commit, made with the `commit` skill. The check runs on the first pull request opened after they reach the base branch.
