# 0-Prototyping

This version exists to discover how the agent harness should work before committing to architecture.

## Purpose

- Identify pain points in running coding agents against the Codex repo.
- Learn the sandbox setup required for useful work.
- Test the shape of task planning, execution, PR creation, and human review.
- Surface policy, safety, and context-management needs early.

## Scope

Allowed:

- Small experiments.
- Throwaway scripts.
- Notes that clarify real constraints.
- Minimal prototypes that answer one question.

Not yet:

- Production architecture.
- Polished UI.
- Generalized platform abstractions.
- Premature support for many repositories or providers.

## Success

This version succeeds when it gives enough evidence to design the first real harness architecture and PR loop.

## Current Artifact Contract

Generated run folders should stay minimal until real agent execution exists:

- `task.json`: exact snapshot of the human-authored task input.
- `run.json`: runner lifecycle metadata only. Avoid duplicating task fields, including task id, or listing sibling files in the same run folder.
- `logs.txt`: timestamped narrative logs from the runner.

Do not create `result.json` until an agent flow exists and the final agent outcome shape is clearer.

## Context Rules

- Keep version-specific context here or close to the relevant code.
- Move accepted project-wide decisions to `../docs/ADR.md`.
- Move current status and next action to `../docs/STATE.md`.
- Move durable research findings to `../docs/RESEARCH.md`.
