import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Task } from "./task.js";

// Run status starts small. More states can come later when sandbox/agent work exists.
export type RunStatus = "started" | "succeeded" | "failed";

// Durable metadata for a single execution attempt.
export type RunRecord = {
  id: string;
  status: RunStatus;
  startedAt: string;
  finishedAt?: string;
  sandbox?: {
    provider: "daytona";
    id?: string;
    state?: string;
    deleted?: boolean;
  };
  command?: {
    exitCode?: number;
  };
  error?: string;
};

// Runtime helpers the CLI uses while one run is active.
export type RunContext = {
  directory: string;
  record: RunRecord;
  appendLog: (message: string) => Promise<void>;
  updateRecord: (updates: Partial<RunRecord>) => Promise<RunRecord>;
};

export async function createRun(task: Task): Promise<RunContext> {
  // Use timestamp + task id so run folders are sortable and human-readable.
  const startedAt = new Date();
  const id = `${formatTimestamp(startedAt)}-${slugify(task.id)}`;
  const directory = path.resolve("runs", id);

  await mkdir(directory, { recursive: true });

  // Stable filenames make each run folder easy to inspect without extra pointers.
  const files = {
    task: path.join(directory, "task.json"),
    metadata: path.join(directory, "run.json"),
    logs: path.join(directory, "logs.txt"),
  };

  let record: RunRecord = {
    id,
    status: "started",
    startedAt: startedAt.toISOString(),
  };

  // Seed the run directory before execution starts.
  await writeJson(files.task, task);
  await writeJson(files.metadata, record);
  await writeFile(files.logs, "", "utf8");

  return {
    directory,
    get record() {
      return record;
    },
    appendLog: async (message: string) => {
      // Plain text logs are easy to inspect while we are still learning the shape.
      const line = `[${new Date().toISOString()}] ${message}\n`;
      await writeFile(files.logs, line, { encoding: "utf8", flag: "a" });
    },
    updateRecord: async (updates: Partial<RunRecord>) => {
      // Rewrite the full metadata file so it always reflects the latest state.
      record = { ...record, ...updates };
      await writeJson(files.metadata, record);
      return record;
    },
  };
}

function formatTimestamp(date: Date): string {
  // Remove punctuation that is awkward in filenames while preserving sort order.
  return date
    .toISOString()
    .replaceAll(":", "")
    .replaceAll(".", "")
    .replace("T", "-")
    .replace("Z", "");
}

function slugify(value: string): string {
  // Keep task ids safe for directory names.
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

async function writeJson(filePath: string, value: unknown): Promise<void> {
  await writeFile(filePath, `${JSON.stringify(value, null, 2)}\n`, "utf8");
}
