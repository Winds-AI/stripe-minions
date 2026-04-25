# Architecture Decision Records

Record actual product, code, architecture, and harness design decisions. Do not record instruction-management decisions here.

Only include sections and alternatives that were actually discussed or are necessary for future work.

Allowed status values: `Proposed | Discussing | Accepted | Superseded`

## ADR-0001: Start With a Minimal CLI Interface

Date: 2026-04-25

Status: Accepted

Decision: The first runnable interface will be a minimal local CLI for starting one agent task.

Reason: The first version should prove the core harness loop before adding Slack, web UI, live viewing, or other product surfaces.

Alternatives rejected:

- Slack-first: adds auth, events, deployment, and message-flow complexity before the harness loop is proven.
- Web-first: useful for demos, but depends on the execution/session loop existing first.
- Multi-interface v0: increases code and coordination without proving the core flow better.

## ADR-0002: Use TypeScript for v0

Date: 2026-04-25

Status: Accepted

Decision: Build the v0 CLI and harness prototype in TypeScript.

Reason: TypeScript keeps the first prototype close to Pi, Daytona, Node tooling, and likely future web/viewer work.

## ADR-0003: Keep Auth Out of Daily Snapshots

Date: 2026-04-25

Status: Accepted

Decision: Daily Daytona snapshots should prepare the agent environment, Pi install, OpenAI Codex checkout, and Codex dependencies, but should not contain ChatGPT Codex auth. Auth should be injected into each sandbox at run start.

Reason: Snapshot refresh should be about reproducible environment speed and repo/dependency freshness. Injecting auth per run keeps token rotation simpler and avoids carrying secrets forward through long-lived snapshots.
