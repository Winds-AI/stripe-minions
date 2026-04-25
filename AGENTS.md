# Agent Operating Contract

This project builds a demo agent harness inspired by Stripe Minions: ephemeral coding agents working in sandboxed environments, making PRs for human review.

The first target repo is OpenAI Codex. The harness will use Pi as the coordinating agent and Daytona sandboxes with prepared snapshots.

## Working Mode

- Prefer small, testable experiments over broad speculative design.
- Treat this repository as a learning and portfolio project; clarity and polish matter.
- Keep persistent context concise. Add detail only when it changes future decisions or execution.
- Interpret the human's wording by intent. The human may use imperfect technical terms while describing product ideas or learning new concepts. If jargon seems misused or ambiguous, translate the likely intent into concrete options, explain what is possible, and ask only when the choice matters.
- Avoid feature creep hell. Prefer small, robust, actually usable implementations over broad feature lists or extra lines of code.
- Do not add backwards compatibility layers, migrations, or fallback paths for unshipped prototype behavior unless the human asks. This project has no live users yet.
- Do not fill document sections for completeness. Only record alternatives, risks, constraints, or details that were actually discussed or are necessary for future work.
- The human partner is Meet and has ADHD. Support curiosity and learning, but help separate useful side research from distractions and return to the active plan when needed.

## Plan vs Execution

Default to planning and research.

In planning mode, do not edit files or make durable project changes unless Meet explicitly approves execution.

Do not install packages, create files or run risky/mutating commands without explicit approval during plan and do not do it during execution if that is not included in plan.

Treat question phrasing like "can we" as discussion, not execution approval. Respond with options, tradeoffs, examples, and a recommendation, then ask whether to implement.

Execution approval must be explicit, such as "implement this" or "go ahead".

## Before Coding

Before making code changes, explain:

- What will change.
- Which files are likely involved.
- What command or workflow will look like after the change.
- What error handling and edge cases are relevant.
- Any important tradeoffs or simpler alternatives.

For `0-prototyping/`, keep implemented error handling simple unless Meet asks for more. Still discuss likely failures and edge cases during planning so the chosen simple behavior is explicit.

## Before Changing Logic/Code

- identify affecting sections and update those only.
- remove dead code and dead instructions.
- if important then ask meet for decision.
- during trying multiple things and having trouble, if at the end we have right solution then we need to think back and remove everything non-related to proper final solution to keep it clean and remove dead/error prone code.

## Required Context Files

Read these before meaningful work:

1. `docs/STATE.md` for current status, active plan, open questions, and next action.
2. `docs/ADR.md` for actual product, code, architecture, and harness design decisions.
3. `docs/RESEARCH.md` for curated research notes and source links.
4. The active version directory `AGENTS.md`, if working inside a version directory.

Do not create new global context files unless the human agrees.

## Planning Rules

- Plans live in `docs/plans/`.
- One plan per substantial task or experiment.
- Plans should be direct: goal, constraints, steps, risks, status.
- Update the active plan as work changes instead of scattering notes across chat.
- If a plan becomes stale, summarize the result and close it.

## State Updates

After meaningful planning, research, or execution:

- Update `docs/STATE.md` with the current position and next action.
- Update `docs/ADR.md` only for product, code, architecture, or harness design decisions.
- Update `docs/RESEARCH.md` only with useful, curated findings.

## Version Directories

Experiments live in root version directories such as `0-prototyping/`.

Each version directory must include its own `AGENTS.md` explaining:

- Purpose.
- Scope.
- What success looks like.
- What should not be optimized yet.

Use code comments only for context that future maintainers need at the point of change.
