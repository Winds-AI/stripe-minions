# Project State

Last updated: 2026-04-26

## Current Goal

Re-evaluate the agent harness implementation path from a clean planning baseline.

## Current Mode

Planning and research by default. Implementation starts only after explicit human approval.

## Active Plan

`docs/plans/2026-04-25-product-shape-research.md`

## Open Questions

- Which Stripe Minions articles and talks should be treated as primary sources?
- What target repository workflow should the demo support first?
- What sandbox or execution environment is best for safe, fast agent runs?
- What is the smallest end-to-end PR loop worth demonstrating?
- How should agents discover and choose MCP tools from a company-wide tool arsenal?
- How should agent session output be viewed live, then named, stored, and served after sandbox shutdown?
- Should the first implementation use an existing agent CLI, an SDK, or a smaller custom runner?

## Recent Findings

- Public Stripe Minions summaries emphasize isolated, pre-warmed developer environments, deterministic orchestration around agent loops, fast local feedback, and human-reviewed PR output.
- Durable implementation decisions have been cleared so the next direction can be evaluated without carrying prior architecture commitments.

## Next Action

Choose the next implementation path to investigate, then write or update a focused plan before coding.
