#!/usr/bin/env node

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

  // 3. Placeholder execution: for now we only prove lifecycle logging.
  await run.appendLog(`Loaded task "${task.title}" for ${task.repo}`);
  await run.appendLog("No sandbox, agent, or result contract is wired yet.");

  // 4. Mark the runner lifecycle complete after current artifacts are written.
  const record = await run.updateRecord({
    status: "succeeded",
    finishedAt: new Date().toISOString(),
  });

  console.log(`Created run ${record.id}`);
  console.log(`Artifacts written to ${run.directory}`);
}

function printUsage(): void {
  console.error("Usage: npm run task -- <task-file>");
}

// Keep top-level errors readable for CLI use.
main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(message);
  process.exitCode = 1;
});
