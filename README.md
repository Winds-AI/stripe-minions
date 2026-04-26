# Stripe Minions

Demo agent harness inspired by Stripe Minions: ephemeral coding agents working in sandboxed environments and preparing PRs for human review.

This repository is currently a planning and research space for shaping the harness before committing to one implementation path.

## Current Focus

- Understand the smallest credible end-to-end coding-agent loop.
- Compare sandbox, repo preparation, auth, task execution, PR, and review flows.
- Keep durable decisions in `docs/ADR.md` only after they are actually chosen.
- Keep curated research in `docs/RESEARCH.md`.
- Keep current state and next action in `docs/STATE.md`.

## Working Style

Prefer small, testable experiments once a direction is chosen. Until then, avoid adding implementation code that locks in architecture too early.
