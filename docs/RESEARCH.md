# Research Notes

Curated findings for the agent harness project. Keep raw exploration out of this file unless it changes decisions or next steps.

## Primary Themes

- Stripe Minions-style ephemeral coding agents.
- Company-specific agent harnesses and policy layers.
- Bot entrypoints such as Slack-triggered agent starts.
- Pi as the coordinating harness agent.
- Daytona sandboxes and reusable snapshots.
- OpenAI Codex repo setup, testing, and PR workflow.
- Searchable MCP tool arsenal across company services.
- Pi session export, archive, and replay/viewer flow.

## Source Queue

- Stripe Minions Part 1: https://stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents
- Stripe Minions Part 2: https://stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents-part-2
- OpenAI Codex repository docs and contribution workflow.
- Daytona docs: https://docs.daytona.io/
- Daytona sandboxes: https://www.daytona.io/docs/en/sandboxes
- Daytona snapshots: https://www.daytona.io/docs/en/snapshots/
- Daytona `llms.txt`: https://www.daytona.io/docs/llms.txt
- Daytona `llms-full.txt`: https://www.daytona.io/docs/llms-full.txt
- Slack bot and event workflow docs.
- MCP server, tool discovery, and tool registry patterns.
- Pi harness internals in `../agents-config/external/pi-mono`.
- Prior art from company-specific agent harnesses, PR agents, and sandboxed coding systems.

## Findings

- Pi stores session exports as HTML files in `pi/sessions`. `docs/pi-session-file-format-example.html` is a sample export.
- User-facing goal: show a person the agent working on a website while the sandbox task is running, then preserve the session for later review.
- Viewer idea has two modes: live view while the sandbox session file is still growing as agent is working on the task, and archive view after the sandbox closes.
- Session archives may need task-based names, metadata, and object storage such as S3 so closed-sandbox work can still be reviewed later for debugging or other reasons.
- A custom viewer could render Pi session HTML and combine it with our separate metadata when the product needs extra task, requester, sandbox, repo, branch, PR, status, or review information.
- Daytona provides sandboxes, snapshots, CLI/API access, and a TypeScript SDK. Relevant docs are available as `llms.txt` and `llms-full.txt` for agent-friendly lookup.
- Daytona TypeScript sandboxes currently start as `daytona` with `HOME=/home/daytona`, but custom image snapshots based on `node:24-bookworm` started as `root` with `HOME=/root`.
- Pi `0.70.2` can use ChatGPT Codex subscription auth from `~/.pi/agent/auth.json`; for the tested account, `openai-codex/gpt-5.2` worked while some `gpt-5.1` Codex variants were rejected as unsupported.
- Public Stripe Minions summaries describe isolated, pre-warmed AWS EC2 devboxes that spin up in about 10 seconds with Stripe code and services pre-loaded; secondary summaries say their warm pool already has the monorepo clone, Bazel/type-check caches warmed, and checkout near/latest master.
- Common agent/CI pattern for balancing speed and freshness is a warm repo or cache plus a deterministic per-run sync step: fetch latest, reset/checkout the requested base SHA, clean task outputs carefully, then create a task branch.

## Research Rules

- Prefer primary sources.
- Record links with one-line relevance notes.
- Move decisions to `docs/ADR.md`; do not bury decisions here.
- Move current status to `docs/STATE.md`; do not use this as a todo list.
