# Product Shape Research

Date: 2026-04-25

Status: Discussing

## Goal

Define the first credible demo shape for a Stripe Minions-style agent harness without committing early to a specific agent, sandbox provider, repository target, or interface.

## Inputs

- Stripe Minions Part 1 and Part 2.
- Candidate target repository workflows.
- Sandbox, devbox, and prepared-environment options.
- Candidate agent CLIs and SDKs.
- Slack-triggered agent starts.
- MCP-backed searchable tool arsenal.

## Questions

- What is the smallest useful end-to-end loop: task intake, sandbox start, agent work, PR creation, human review?
- What is the smallest command or product surface that can start one useful agent run?
- What MCP tools are needed for the first demo, and how should the agent discover them?
- How should agent session output be viewed live while work is running, then persisted and viewed after sandbox shutdown?
- How should the live viewer receive updates from a growing session artifact inside the sandbox?
- Should a custom viewer render native agent session output directly, or convert session data into a product-specific UI with separate metadata?
- What should the prototype prove before a real architecture hardens?

## Constraints

- Planning and research only until the human explicitly approves coding.
- Keep durable context in `STATE`, `ADR`, and `RESEARCH`.
- Keep v0 minimal: one task, one isolated environment, one agent run, one reviewable output.
- Avoid feature breadth, unnecessary fallback paths, and backwards compatibility for unshipped prototype behavior.

## Next Steps

1. Decide the next execution step: local command first, direct agent integration first, or sandbox-backed run first.
2. Pick the smallest target repository/task shape for the demo.
3. Read and summarize the two Stripe Minions posts before expanding the product surface.
4. Extract product capabilities and architecture hints.
5. Compare those hints against candidate agents, sandbox providers, interfaces, Slack, and MCP needs.
