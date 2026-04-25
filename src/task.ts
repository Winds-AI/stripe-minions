import { readFile } from "node:fs/promises";
import path from "node:path";

// The task file is the human-authored input to one agent run.
export type Task = {
  id: string;
  title: string;
  repo: string;
  prompt: string;
  baseBranch: string;
  taskBranch: string;
  command: string;
  requester: string;
  tags: string[];
};

type JsonObject = Record<string, unknown>;

export async function loadTask(taskPath: string): Promise<Task> {
  try {
    // Resolve from the current working directory so CLI calls are predictable.
    const resolvedPath = path.resolve(taskPath);
    const raw = await readFile(resolvedPath, "utf8");
    const parsed = parseJsonObject(raw);

    // Normalize unknown JSON into the exact task shape the runner understands.
    return {
      id: readRequiredString(parsed, "id"),
      title: readRequiredString(parsed, "title"),
      repo: readRequiredString(parsed, "repo"),
      prompt: readRequiredString(parsed, "prompt"),
      baseBranch: readRequiredString(parsed, "baseBranch"),
      taskBranch: readRequiredString(parsed, "taskBranch"),
      command: readRequiredString(parsed, "command"),
      requester: readRequiredString(parsed, "requester"),
      tags: readRequiredStringArray(parsed, "tags"),
    };
  } catch {
    invalidTask();
  }
}

function parseJsonObject(raw: string): JsonObject {
  const parsed: unknown = JSON.parse(raw);

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    invalidTask();
  }

  return parsed as JsonObject;
}

// Specific validation failures are collapsed into "Task invalid" by loadTask.
function readRequiredString(object: JsonObject, key: string): string {
  const value = object[key];

  if (typeof value !== "string" || value.trim() === "") {
    invalidTask();
  }

  return value;
}

function readRequiredStringArray(object: JsonObject, key: string): string[] {
  const value = object[key];

  if (!Array.isArray(value) || value.some((item) => typeof item !== "string")) {
    invalidTask();
  }

  return value;
}

function invalidTask(): never {
  throw new Error("Invalid task");
}
