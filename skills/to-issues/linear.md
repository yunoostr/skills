# Linear

Use the Linear MCP server (`https://mcp.linear.app/mcp`). If its tools (`save_issue`, `list_issues`, `list_issue_labels`) aren't available, tell the user to connect it and stop: no API calls, no browser.

- **Existing issues**: `list_issues` with the project, and the milestone if there is one.
- **Labels**: `list_issue_labels`. Create any missing `risk:low` (green), `risk:medium` (orange), `risk:high` (red) and `needs-video` label with `save_issue_label` at the workspace level, so every team gets them.
- **Issue**: `save_issue` with `team`, `title`, `description`, `project`, `milestone` when there is one, `labels`, and `template` when `AGENTS.md` names one. The description replaces the template's body, so it carries every section.
- **Dependencies**: pass `blockedBy` with the identifiers (`KEY-12`) of the issues already created that block this one.
