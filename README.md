<p align="center">
  <img src=".github/assets/banner.jpg" alt="skills" width="100%">
</p>

# Skills

The agent skills I use every day: a workflow from idea to pull request through Linear or GitHub Issues, plus the writing rules that keep agents from producing slop.

## Install

Claude Code:

```bash
/plugin marketplace add yunoostr/skills
/plugin install yunoostr-skills@yunoostr
```

Any other agent (Cursor, Codex, OpenCode, Gemini CLI...):

```bash
npx skills@latest add yunoostr/skills
```

## Skills

| Skill | What it does |
|---|---|
| [anti-slop](skills/anti-slop/SKILL.md) | Writing that doesn't read as AI-generated. |
| [translate-in-chat](skills/translate-in-chat/SKILL.md) | `/translate-in-chat fr <file>`: the file translated in the chat, the file itself untouched. |

## License

MIT
