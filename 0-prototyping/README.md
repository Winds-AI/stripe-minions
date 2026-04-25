# 0-Prototyping

Minimal v0 structure for proving one TypeScript CLI task run.

Current shape:

```text
package.json
tsconfig.json
src/
  cli.ts
  run.ts
  task.ts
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

The command creates a timestamped folder under `runs/` with:

- `task.json`: the task input copied into the run.
- `run.json`: lifecycle metadata for this run.
- `logs.txt`: timestamped log lines from the runner.
