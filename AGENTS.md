# Writing skills in this repo

Every skill lives in `skills/<category>/<name>/SKILL.md`. A category folder holds skill folders only:

- `setup`: prepares a repository for the other skills.
- `plan`: frames, researches and splits the work before any code.
- `build`: writes, debugs and proves the code.
- `delegate`: passes work to another agent.
- `ship`: takes a diff to a mergeable pull request.
- `write`: writes or translates text.
- `improve`: makes the agent setup better from what went wrong.

A new skill goes in the category of the README table it is listed under. The `skills` CLI skips folders named `build`, so the root `skills.sh.json` lists `skills/build` for it: keep that entry. Whatever the skill needs sits beside it: reference files, templates, scripts. Nothing in one skill's folder points into another's.

## Frontmatter

- `name`: kebab-case, identical to the folder name.
- `description`: the one part of the skill that sits in the agent's context on every turn. It decides when the skill fires.
  - **Model-invoked** (the default): what the skill does, then `Use when` and one trigger per distinct case. Put the skill's leading word first. Two synonyms for the same case are one trigger: keep one.
  - **User-invoked**: add `disable-model-invocation: true` when the skill should only run because a human typed `/<name>`. The description becomes one line for a person scanning the slash menu, with no trigger list.
- Wrap the description in double quotes when it contains `: `.

## Body

- Open with one or two sentences: the job, then the rule that makes this skill behave differently from what the agent would do anyway.
- Keep `SKILL.md` under about 100 lines. Material that only some runs need goes in a sibling file, behind a line that says when to read it ("For a Backend issue, read `backend.md`").
- Steps are numbered, and each ends on something the agent can check: a command that prints nothing, a file that exists, the user's explicit ok.
- Reference material is grouped by concept, one heading each, so a rule and its exceptions sit together.
- Introduce a **leading word** in bold once, then reuse the bare word instead of re-explaining it.
- Write the behaviour you want. Keep "never" for hard guardrails (pushing, committing without approval) and put the right action next to it.
- Delete any sentence the agent would follow without being told.
- Show one real example (a before and after, the exact command) rather than describing it with adjectives.
- To use another skill, write `Call the Skill tool with "<name>".` A user-invoked skill can't be called that way: tell the user to type it.

## Project values stay out of skills

Team keys, label names, issue templates, base branches and paths belong to the project that uses the skill, not to the skill. A skill reads them from that project's `AGENTS.md` or `CLAUDE.md`, and asks the user when they are missing.

## Outward-facing actions

Anything other people will see (a commit, a push, a Linear issue, a pull request) is shown in full first, and runs only after an explicit ok in an interactive session.

## Scripts

Node 22 or later, no dependencies, `.mjs`, with a `node --test` file next to the script. They run on macOS and Linux.

## Prose

Everything in this repo is in English and follows `skills/write/anti-slop/SKILL.md`. Before saving a file, `grep -nE "—|–|·" <file>` prints nothing.

## Adding or renaming a skill

Update its line in `README.md`.

## Plugin version

Neither `.claude-plugin/plugin.json` nor the plugin's entry in `marketplace.json` has a `version`, so Claude Code uses the latest commit as the version and every merge is an update. Keep it out of both: a fixed number hides new commits from `claude plugin update` until someone changes it.
