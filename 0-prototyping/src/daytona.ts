import { Daytona } from "@daytona/sdk";
import type { RunContext } from "./run.js";
import type { Task } from "./task.js";

type SandboxSummary = {
  id?: string;
  state?: string;
};

export async function runDaytonaTask(
  task: Task,
  run: RunContext,
): Promise<number | undefined> {
  const daytona = new Daytona();
  let sandbox: Awaited<ReturnType<Daytona["create"]>> | undefined;

  try {
    await run.appendLog("Creating Daytona sandbox with language=typescript.");
    sandbox = await daytona.create({ language: "typescript" });

    const sandboxSummary = summarizeSandbox(sandbox);
    await run.appendLog(`Created Daytona sandbox: ${JSON.stringify(sandboxSummary)}`);
    await run.updateRecord({
      sandbox: {
        provider: "daytona",
        ...sandboxSummary,
        deleted: false,
      },
    });

    await run.appendLog(`Executing command in sandbox: ${task.command}`);
    const response = await sandbox.process.executeCommand(task.command);
    await run.appendLog(`Command response keys: ${Object.keys(response).join(", ")}`);
    await run.appendLog(`Command exit code: ${String(response.exitCode)}`);

    if (response.result) {
      await run.appendLog(`Command stdout:\n${response.result.trimEnd()}`);
    }

    if (response.artifacts) {
      await run.appendLog(`Command artifact keys: ${Object.keys(response.artifacts).join(", ")}`);
    }

    return response.exitCode;
  } finally {
    if (sandbox) {
      const sandboxSummary = summarizeSandbox(sandbox);
      await run.appendLog("Deleting Daytona sandbox.");
      await daytona.delete(sandbox);
      await run.updateRecord({
        sandbox: {
          provider: "daytona",
          ...sandboxSummary,
          deleted: true,
        },
      });
      await run.appendLog("Deleted Daytona sandbox.");
    }
  }
}

function summarizeSandbox(sandbox: unknown): SandboxSummary {
  if (!sandbox || typeof sandbox !== "object") {
    return {};
  }

  const object = sandbox as Record<string, unknown>;

  return {
    id: typeof object.id === "string" ? object.id : undefined,
    state: typeof object.state === "string" ? object.state : undefined,
  };
}
