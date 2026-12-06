# OpenAI models (Codex)

Model ids, from the [Codex models page](https://learn.chatgpt.com/docs/models):

- `gpt-6.2-sol`: everyday coding, close to Astra at about a quarter of the cost.
- `gpt-6.2-astra`: the most capable, for demanding work.
- `gpt-6.1-terra`: fast, built for visual understanding and computer use. Needs Codex CLI 0.159.0 or later.

Effort is `model_reasoning_effort`: `low`, `medium` or `high` here. Codex also offers `xhigh`, `max` and `ultra`; use them only when the user asks. Set the model with `--model` (`-m`) and the effort with `-c model_reasoning_effort=<level>` on `codex` and `codex exec`.

| Task | Model | Effort |
|---|---|---|
| Repetitive work (merge the base in, fix lint, rename, update a description) | `gpt-6.2-sol` | low |
| Take screenshots or drive a UI | `gpt-6.1-terra` | low |
| A simple UI component | `gpt-6.2-sol` | medium |
| A page or a screen | `gpt-6.2-sol` | medium |
| Integrate a REST API | `gpt-6.2-sol` | medium |
| A CRUD feature | `gpt-6.2-sol` | medium |
| Forms and validation | `gpt-6.2-sol` | medium |
| Routing and navigation | `gpt-6.2-sol` | medium |
| Review a small pull request | `gpt-6.2-sol` | medium |
| Integrate a complex design | `gpt-6.2-sol` | high |
| Review a large pull request | `gpt-6.2-sol` | high |
| Frontend architecture | `gpt-6.2-astra` | high |
| The overall architecture of an app | `gpt-6.2-astra` | high |
| A database schema and the relations between tables | `gpt-6.2-astra` | high |
| Authentication setup | `gpt-6.2-astra` | high |
| Row-level security policies and permissions | `gpt-6.2-astra` | high |
| Complex SQL migrations | `gpt-6.2-astra` | high |
| Debug a complex problem, or a bug that is hard to reproduce | `gpt-6.2-astra` | high |
| Concurrency problems | `gpt-6.2-astra` | high |
| Performance work | `gpt-6.2-astra` | high |
| Refactor a large codebase | `gpt-6.2-astra` | high |
| A complex feature that cuts across the app | `gpt-6.2-astra` | high |
| A security or permissions audit | `gpt-6.2-astra` | high |

## Why these picks

Published results as of December 2026, not a local run:

- On [Vals AI's Terminal-Bench 4.0](https://www.vals.ai/benchmarks/terminal-bench-4), Astra scores 63.1% at $4.69 per task and Sol 60.6% at $1.13. Sol is the better default; Astra is kept for the work where the last points matter.
- Terra scores 49.5% at $2.16 per task there: weaker and dearer per task than Sol, so it only takes the visual work it is built for. `gpt-6-luna` scores 13.6% and is left out of agent work. `gpt-6-astra` and `gpt-6.1-sol` score below their 6.2 versions at the same or a higher price.
- Prices per million tokens, input and output, from [OpenAI's announcement](https://openai.com/index/introducing-gpt-6-2-astra-sol): Astra $8 and $40, Sol $2 and $10.
- No source publishes 6.2 scores by effort level, so the efforts follow the Claude table. Raise one only after measuring a gain.
