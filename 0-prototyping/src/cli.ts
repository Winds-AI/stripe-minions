#!/usr/bin/env node

import "dotenv/config";
import { runDaytonaTask } from "./daytona.js";
import { createRun } from "./run.js";
import { loadTask } from "./task.js";

async function main(): Promise<void> {
  // 1. Parse the tiny CLI surface: one task file path.
  const [taskPath] = process.argv.slice(2);

  if (!taskPath) {
    printUsage();
    process.exitCode = 1;
    return;
  }

  // 2. Turn the task file into a validated object, then start a run record.
  const task = await loadTask(taskPath);
  const run = await createRun(task);

  try {
    // 3. Run the smallest Daytona lifecycle: create sandbox, execute command, delete sandbox.
    await run.appendLog(`Loaded task "${task.title}" for ${task.repo}`);
    const exitCode = await runDaytonaTask(task, run);

    // 4. Mark the runner lifecycle complete after current artifacts are written.
    const record = await run.updateRecord({
      status: exitCode === 0 ? "succeeded" : "failed",
      finishedAt: new Date().toISOString(),
      command: { exitCode },
    });

    console.log(`Created run ${record.id}`);
    console.log(`Artifacts written to ${run.directory}`);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    await run.appendLog(`Run failed: ${message}`);
    await run.updateRecord({
      status: "failed",
      finishedAt: new Date().toISOString(),
      error: message,
    });
    throw error;
  }
}

function printUsage(): void {
  console.error("Usage: ./bin/stripe-minions <task-file>");
}

// Keep top-level errors readable for CLI use.
main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(message);
  process.exitCode = 1;
});
