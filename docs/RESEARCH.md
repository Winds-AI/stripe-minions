# Research Notes

Curated findings for the agent harness project. Keep raw exploration out of this file unless it changes decisions or next steps.

## Primary Themes

- Stripe Minions-style ephemeral coding agents.
- Company-specific agent harnesses and policy layers.
- Bot entrypoints such as Slack-triggered agent starts.
- Candidate coordinating agents, CLIs, or SDKs.
- Sandboxes, devboxes, reusable images, and prepared environments.
- Target repository setup, testing, and PR workflow.
- Searchable MCP tool arsenal across company services.
- Agent session export, archive, and replay/viewer flow.

## Source Queue

- Stripe Minions Part 1: https://stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents
- Stripe Minions Part 2: https://stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents-part-2
- Candidate target repository docs and contribution workflow.
- Daytona docs: https://docs.daytona.io/
- Daytona sandboxes: https://www.daytona.io/docs/en/sandboxes
- Daytona snapshots: https://www.daytona.io/docs/en/snapshots/
- Daytona `llms.txt`: https://www.daytona.io/docs/llms.txt
- Daytona `llms-full.txt`: https://www.daytona.io/docs/llms-full.txt
- Slack bot and event workflow docs.
- MCP server, tool discovery, and tool registry patterns.
- Candidate agent harness internals, including Pi if it remains under consideration.
- Prior art from company-specific agent harnesses, PR agents, and sandboxed coding systems.

## Findings

- User-facing goal: show a person the agent working on a website while the sandbox task is running, then preserve the session for later review.
- Viewer idea has two modes: live view while the sandbox session file is still growing as agent is working on the task, and archive view after the sandbox closes.
- Session archives may need task-based names, metadata, and object storage such as S3 so closed-sandbox work can still be reviewed later for debugging or other reasons.
- A custom viewer could render agent session output and combine it with separate metadata when the product needs extra task, requester, sandbox, repo, branch, PR, status, or review information.
- Daytona provides sandboxes, snapshots, CLI/API access, and a TypeScript SDK. Relevant docs are available as `llms.txt` and `llms-full.txt` for agent-friendly lookup.
- Public Stripe Minions summaries describe isolated, pre-warmed AWS EC2 devboxes that spin up in about 10 seconds with Stripe code and services pre-loaded; secondary summaries say their warm pool already has the monorepo clone, Bazel/type-check caches warmed, and checkout near/latest master.
- Common agent/CI pattern for balancing speed and freshness is a warm repo or cache plus a deterministic per-run sync step: fetch latest, reset/checkout the requested base SHA, clean task outputs carefully, then create a task branch.
- In Stripe Minions, devboxes are isolated cloud development machines for agents and humans. Public sources name AWS EC2, pre-warmed code/tools/services, no production access, and reuse of normal developer tooling as key properties.
- Stripe Minions are described as using a fork of Block's open-source Goose agent, not a simple shell-out to the stock Goose CLI. Stripe customized the orchestration around the agent loop for git operations, linting, tests, CI retry limits, and PR creation.
- Stripe's Toolshed pattern is a central MCP server with hundreds of internal tools. Public descriptions emphasize deterministic context preparation and curated relevant tools/context rather than exposing every tool to the agent and hoping it explores correctly.
- CI flake detection is best understood as a pattern detector: the same test has inconsistent pass/fail results on the same or unrelated code changes. CI can create tickets or trigger a Minion-style workflow, but the agent still investigates and fixes the underlying cause.
- OpenClaw's public docs describe a harness/runtime model: a main orchestrator can select PI, Codex, ACP, or custom harness plugins. This supports treating the inner coding agent as replaceable behind a runner interface.
- For this project, Pi CLI plus Pi's generated session HTML is a plausible first runner/viewer path because it already captures messages, tool calls, and session history. Treat the HTML as a session artifact, not the only source of truth; keep minimal structured metadata such as task id, prompt, repo, branch, sandbox id, status, session artifact path, PR URL, and timestamps.
- Pi SDK may become preferable if it provides structured streaming events, native resume/session ids, or cleaner integration than reading Pi CLI session artifacts. Until then, a `PiCliRunner` behind a small `AgentRunner` abstraction keeps the prototype flexible.
- Slack Events API best practices: verify requests using the raw body and signing secret, respond with an HTTP 2xx within 3 seconds, avoid doing slow work before acknowledgement, and use retries headers carefully to avoid duplicate side effects.
- Slack slash command best practices: payloads are `application/x-www-form-urlencoded`; use `user_id`, `channel_id`, and other IDs rather than names; respond within 3 seconds; return explicit `response_type`; enable escaping so mentions/channels/links arrive as stable Slack IDs.
- Cloudflare Workers fits the Slack receiver role well because Workers provide fast HTTP handlers, Web Crypto for HMAC verification, `ctx.waitUntil` for post-ack work, and encrypted deployed secrets via `wrangler secret put`.

## Research Rules

- Prefer primary sources.
- Record links with one-line relevance notes.
- Move decisions to `docs/ADR.md`; do not bury decisions here.
- Move current status to `docs/STATE.md`; do not use this as a todo list.
