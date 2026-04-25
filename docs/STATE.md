# Project State

Last updated: 2026-04-25

## Current Goal

Refine the minimal TypeScript CLI runner before adding real agent execution.

## Current Mode

Planning and research by default. Implementation starts only after explicit human approval.

## Active Version

`0-prototyping/`

Purpose: discover the real pain points in building the harness before committing to architecture.

## Active Plan

`docs/plans/2026-04-25-product-shape-research.md`

## Open Questions

- Which Stripe Minions articles and talks should be treated as primary sources?
- What exact OpenAI Codex repo workflow should the demo support first?
- What Daytona snapshot contents are required for a useful Codex sandbox?
- What is the smallest end-to-end PR loop worth demonstrating?
- What metadata and logs should every run preserve before an agent result contract exists?
- How should agents discover and choose MCP tools from a company-wide tool arsenal?
- How should Pi session HTML exports be viewed live, then named, stored, and served after sandbox shutdown?

## Next Action

Use the repo-local `./bin/stripe-minions` CLI from `0-prototyping/`, inspect the generated run folder, then decide the next execution step: local command first or Pi invocation first.
