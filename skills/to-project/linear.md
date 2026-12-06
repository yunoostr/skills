# Linear

Use the Linear MCP server (`https://mcp.linear.app/mcp`). If its tools (`save_project`, `save_milestone`, `list_projects`) aren't available, tell the user to connect it and stop: no API calls, no browser.

- **Duplicates**: `list_projects` with the team and the intended name as `query`.
- **Project**: `save_project` with `name`, `addTeams: ["<KEY>"]`, `summary` (one line, 255 characters at most), `description` (the skeleton, filled), and `template` when `AGENTS.md` names one. The description replaces the template's body, so it carries every section.
- **Milestones**: a template can create milestones of its own (often `M1: rename me`). Reuse them first with `save_milestone` and their `id`, setting `name` and `description`. Create the rest with `save_milestone`, `project`, `name` and `description`, in order.
- **Screens**: upload each image with `prepare_file_upload` and put the Markdown it returns in the Screens section.
