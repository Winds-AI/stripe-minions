# Project State

Last updated: 2026-04-26

## Current Goal

Build the first Slack bot entrypoint for Banaaanans, starting with a hello-world response.

## Current Mode

Planning and research by default. Implementation starts only after explicit human approval.

## Active Plan

-

## Open Questions

- What target repository workflow should the demo support first?
- What sandbox or execution environment is best for safe, fast agent runs?
- What is the smallest end-to-end PR loop worth demonstrating?
- How should agents discover and choose MCP tools from a company-wide tool arsenal?
- How should agent session output be viewed live, then named, stored, and served after sandbox shutdown?
- Should the first implementation use an existing agent CLI, an SDK, or a smaller custom runner?
- Should the first runner use Pi CLI session HTML as the live/archive artifact, or Pi SDK structured events if available?

## Recent Findings

- Public Stripe Minions summaries emphasize isolated, pre-warmed developer environments, deterministic orchestration around agent loops, fast local feedback, and human-reviewed PR output.
- Durable implementation decisions have been cleared so the next direction can be evaluated without carrying prior architecture commitments.
- Stripe Minions use a fork of Goose wrapped by deterministic orchestration; this points toward a small harness around a replaceable agent runner rather than delegating all workflow control to a raw agent CLI.
- OpenClaw's harness model supports the same idea: keep orchestration separate from the specific inner coding agent/runtime.
- Pi CLI session HTML may satisfy the near-term requirement to stream/view agent work while running and preserve the finished session, but minimal structured run metadata is still needed outside the HTML artifact.
- Slack app manifest is configured for `Banaaanans`: bot user, `/banaaanans` slash command, app mention and message events, interactivity endpoint, broad conversation/user read scopes for future agent context, and `chat:write`/`chat:write.public` for posting.
- The `/banaaanans` command uses `should_escape: true` so Slack sends mentions, channels, and links as stable Slack IDs in command payload text.
- A first Cloudflare Worker Slack bot lives under `slack-bot/`. It uses plain TypeScript, verifies Slack request signatures from the raw body, fast-acks Events API requests, uses `ctx.waitUntil` for async replies, ignores Slack retries, handles `/health`, and responds to `/banaaanans` plus `app_mention` with `Hello world from Banaaanans!`.
- The Slack bot Worker has been deployed and redeployed at `https://banaaanans-slack-bot.windoser-ai.workers.dev`; Wrangler secrets are configured in Cloudflare for `SLACK_BOT_TOKEN` and `SLACK_SIGNING_SECRET`.
- `slack-bot/` uses pnpm and `pnpm run typecheck` passed after the Worker refactor.

## Next Action

Update/reinstall the Slack app manifest in the Slack app dashboard if the latest manifest changes are not already applied, then test `/banaaanans hello` and `@Banaaanans hello` in a channel where the bot is present.
