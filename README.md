# Stripe Minions

Demo agent harness inspired by Stripe Minions: ephemeral coding agents working in Daytona sandboxes and preparing PRs for human review.

Current shape:

```text
package.json
tsconfig.json
src/
  cli.ts
  daytona.ts
  run.ts
  task.ts
scripts/
  refresh-codex-snapshot.ts
bin/
  stripe-minions
tasks/
  example.json
runs/
```

Install dependencies:

```bash
npm install
```

Run a task file:

```bash
./bin/stripe-minions tasks/example.json
```

Refresh the daily Codex snapshot manually:

```bash
npm run refresh:codex-snapshot
```

The task command creates a timestamped folder under `runs/` with:

- `task.json`: the task input copied into the run.
- `run.json`: lifecycle metadata for this run.
- `logs.txt`: timestamped log lines from the runner.
