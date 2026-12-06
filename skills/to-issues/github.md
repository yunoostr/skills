# GitHub Issues

Use `gh` on the current repository. A project is a parent issue labelled `project`, and its milestones are GitHub milestones named `<project name>: <milestone name>` (see the `to-project` skill).

- **Existing issues**: `gh issue view <parent> --json body` for the brief, and the sub-issues already there with `gh api repos/{owner}/{repo}/issues/<parent>/sub_issues --jq '.[].title'`.
- **Labels**: create any missing one from `gh label list`: `gh label create risk:low --color 2da44e`, `risk:medium` with `d4a72c`, `risk:high` with `cf222e`, `needs-video` with `8250df`.
- **Issue**: write the body to a file, then `gh issue create --title "<title>" --body-file <file> --label "risk:<level>" --milestone "<milestone title>"`, adding `--label needs-video` when it applies.
- **Attach it to the project**: the sub-issue API takes the issue's id, not its number. `id=$(gh api repos/{owner}/{repo}/issues/<n> --jq .id)`, then `gh api repos/{owner}/{repo}/issues/<parent>/sub_issues -F sub_issue_id=$id`.
- **Dependencies**: for each blocker, `blocker=$(gh api repos/{owner}/{repo}/issues/<blocker> --jq .id)`, then `gh api repos/{owner}/{repo}/issues/<n>/dependencies/blocked_by -F issue_id=$blocker`.
