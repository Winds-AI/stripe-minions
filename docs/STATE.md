# Project State

Last updated: 2026-04-25

## Current Goal

Use a Daytona snapshot that has Pi and the OpenAI Codex repo prepared, while injecting ChatGPT Codex auth into each sandbox at run start.

## Current Mode

Planning and research by default. Implementation starts only after explicit human approval.

## Active Plan

`docs/plans/2026-04-25-product-shape-research.md`

## Open Questions

- Which Stripe Minions articles and talks should be treated as primary sources?
- What exact OpenAI Codex repo workflow should the demo support first?
- What Daytona snapshot contents are required for a useful Codex sandbox?
- What is the smallest end-to-end PR loop worth demonstrating?
- How should agents discover and choose MCP tools from a company-wide tool arsenal?
- How should Pi session HTML exports be viewed live, then named, stored, and served after sandbox shutdown?
- What exact Pi install/run command should the Daytona prototype use after auth is in place?

## Recent Findings

- Daytona custom-image snapshot sandboxes based on `node:24-bookworm` start as `root` with `HOME=/root`, so per-run Pi auth should be injected at `/root/.pi/agent/auth.json`.
- `openai-codex/gpt-5.1` and `openai-codex/gpt-5.1-codex-max` were rejected for this ChatGPT account; `openai-codex/gpt-5.2` worked.
- Daily snapshots should not include auth. They should install Pi, clone `openai/codex`, and prepare Codex dependencies. Each agent sandbox should receive auth at startup.
- `package.json`, `src/`, `tasks/`, and `scripts/` are the prototype surface.
- Daily snapshot refresh will be scheduled by `.github/workflows/refresh-codex-snapshot.yml`, which runs `npm run refresh:codex-snapshot` and updates `CODEX_SNAPSHOT_NAME` plus `CODEX_SNAPSHOT_CODEX_SHA` repository variables after smoke tests pass.

## Next Action

Use `CODEX_SNAPSHOT_NAME` in the agent-run sandbox creation path, then inject auth, fetch latest Codex `main`, and create the task branch from the task file with `git checkout -B <taskBranch>`.
