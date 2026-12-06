---
name: worker-model
description: Picks the model and reasoning effort for a subagent or worker from the task it gets. Use whenever you start, dispatch or delegate to another agent (a subagent, a worker, a reviewer, a background run), on Claude or on OpenAI models.
---

# Worker model

Every agent you start gets a model and an effort chosen for its task, passed explicitly. The harness default is never the choice: a cheap model on hard work wastes the run, and a strong model on a lint fix wastes the budget.

## Effort

| Effort | For |
|---|---|
| **low** | Simple, repetitive work: merge the base branch in, fix a lint error, update a description, take screenshots. |
| **medium** | Everyday, well-defined development: a component, a screen, an API integration, a form, a CRUD feature. |
| **high** | Architecture, debugging, complex logic, security, anything where a wrong turn costs hours. |

## Steps

1. **Name the task** in one line, the way you will brief the agent.
2. **Read the table for the provider you are starting the agent on**: `claude-worker.md` for Claude models, `openai-worker.md` for OpenAI models (Codex). Find the row closest to the task. Between two rows, take the higher one.
3. **Pass both values** when you start the agent (`--model` and `--effort`, or the harness's equivalent), and write them where the work is tracked (the task, the issue, the item), so a reviewer can see why the run looked the way it did.

## Follow-ups

A follow-up sent to an agent already running keeps its model. When the follow-up needs another level (a small lint fix after a big feature, or a hard bug found during a simple task), start a new agent with the right model instead.
