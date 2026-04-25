# Product Shape Research

Date: 2026-04-25

Status: Discussing

## Goal

Define the first credible demo shape for a Stripe Minions-style agent harness using Pi, Daytona sandboxes, and the OpenAI Codex repo.

## Inputs

- Stripe Minions Part 1 and Part 2.
- OpenAI Codex repo workflow.
- Daytona sandbox and snapshot requirements.
- Pi session files in `pi/sessions`.
- Pi internals in `../agents-config/external/pi-mono`.
- Slack-triggered agent starts.
- MCP-backed searchable tool arsenal.
- Minimal local CLI as the first interface.
- TypeScript CLI for the first prototype.

## Questions

- What is the smallest useful end-to-end loop: task intake, sandbox start, agent work, PR creation, human review?
- What is the smallest TypeScript CLI command and task-file shape that can start one useful agent run?
- What MCP tools are needed for the first demo, and how should the agent discover them?
- How should Pi session exports be viewed live while work is running, then persisted and viewed after sandbox shutdown?
- How should the live viewer receive updates from a growing Pi session file inside the sandbox?
- Should a custom viewer use Pi's session HTML directly, or convert session data into a product-specific UI with separate metadata?
- What should the prototype prove before a real architecture hardens?

## Constraints

- Planning and research only until the human explicitly approves coding.
- Keep durable context in `STATE`, `ADR`, and `RESEARCH`.
- Keep v0 minimal: one local CLI entrypoint, one task, one sandbox, one agent run.
- Use TypeScript for the v0 CLI and harness code.
- Avoid feature breadth, unnecessary fallback paths, and backwards compatibility for unshipped prototype behavior.

## Next Steps

1. Review the current repo-local CLI skeleton and generated run artifacts.
2. Decide the next execution step: local command first, Pi direct first, or Daytona-backed run first.
3. Read and summarize the two Stripe Minions posts before expanding the product surface.
4. Extract product capabilities and architecture hints.
5. Compare those hints against Pi, Daytona, Codex, CLI, Slack, and MCP needs.

## Current Prototype Result

The repo now has a minimal repo-local TypeScript CLI wrapper:

```bash
./bin/stripe-minions tasks/example.json
```

It loads a task file and creates a timestamped run folder with `task.json`, `run.json`, and `logs.txt`. It does not create `result.json` yet because the agent outcome contract is intentionally future-only until a real agent flow exists.

The daily Daytona snapshot refresh is represented by:

```bash
npm run refresh:codex-snapshot
```

GitHub Actions will run that script on a daily schedule from `.github/workflows/refresh-codex-snapshot.yml`.
