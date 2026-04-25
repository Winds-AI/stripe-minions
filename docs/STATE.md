# Project State

Last updated: 2026-04-25

## Current Goal

Decide the next execution step after the minimal repo-local TypeScript CLI skeleton.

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
- What should the CLI execute first: a local command, Pi directly, or a Daytona-backed Pi run?
- How should agents discover and choose MCP tools from a company-wide tool arsenal?
- How should Pi session HTML exports be viewed live, then named, stored, and served after sandbox shutdown?

## Next Action

Discuss and choose the next prototype step. Current recommendation: add local command execution before Pi or Daytona so the runner can learn process capture, exit codes, logs, and failure states with minimal integration risk.
