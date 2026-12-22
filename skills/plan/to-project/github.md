# GitHub Issues

Use `gh` on the current repository. GitHub has no project object with a brief, so a project is a **parent issue** labelled `project`, and its milestones are GitHub milestones. The `to-issues` skill then attaches each issue to its milestone and makes it a sub-issue of the parent.

- **Duplicates**: `gh issue list --label project --state all --search "<name>"`.
- **Label**: if `gh label list` has no `project` label, create it: `gh label create project --description "A feature or phase, with its brief"`.
- **Project**: write the skeleton to a file, then `gh issue create --title "<name>" --label project --body-file <file>`.
- **Milestones**: one per step, `gh api repos/{owner}/{repo}/milestones -f title="<project name>: <milestone name>" -f description="<description>"`. GitHub milestones belong to the whole repository, so the project name in the title keeps them apart. List them, with their links, at the end of the parent issue's body (`gh issue edit <n> --body-file <file>`).
- **Screens**: reference each image as `![<caption>](<file>)` in the body file and add `--attach <file>` to `gh issue create` or `gh issue edit` (gh 2.99.0 or later), run from the folder the paths are relative to: gh uploads it and swaps the path for its URL. Design files that are not images (a Figma link, a path in a repo) are linked.
