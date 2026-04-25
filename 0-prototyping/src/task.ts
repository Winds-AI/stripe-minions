import { readFile } from "node:fs/promises";
import path from "node:path";

// The task file is the human-authored input to one agent run.
export type Task = {
  id: string;
  title: string;
  repo: string;
  prompt: string;
  baseBranch: string;
  requester?: string;
  tags?: string[];
};

type JsonObject = Record<string, unknown>;

export async function loadTask(taskPath: string): Promise<Task> {
  // Resolve from the current working directory so CLI calls are predictable.
  const resolvedPath = path.resolve(taskPath);
  const raw = await readFile(resolvedPath, "utf8");
  const parsed = parseJsonObject(raw, resolvedPath);

  // Normalize unknown JSON into the exact task shape the runner understands.
  return {
    id: readRequiredString(parsed, "id", resolvedPath),
    title: readRequiredString(parsed, "title", resolvedPath),
    repo: readRequiredString(parsed, "repo", resolvedPath),
    prompt: readRequiredString(parsed, "prompt", resolvedPath),
    baseBranch: readRequiredString(parsed, "baseBranch", resolvedPath),
    requester: readOptionalString(parsed, "requester", resolvedPath),
    tags: readOptionalStringArray(parsed, "tags", resolvedPath),
  };
}

function parseJsonObject(raw: string, filePath: string): JsonObject {
  // Keep JSON parsing errors attached to the task file path for easier debugging.
  try {
    const parsed: unknown = JSON.parse(raw);

    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new Error("expected a JSON object");
    }

    return parsed as JsonObject;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`Could not parse task file ${filePath}: ${message}`);
  }
}

// Small validators are enough for the prototype and make error messages direct.
function readRequiredString(
  object: JsonObject,
  key: string,
  filePath: string,
): string {
  const value = object[key];

  if (typeof value !== "string" || value.trim() === "") {
    throw new Error(`Task file ${filePath} must include a non-empty "${key}" string`);
  }

  return value;
}

// Optional fields still get validated when present.
function readOptionalString(
  object: JsonObject,
  key: string,
  filePath: string,
): string | undefined {
  const value = object[key];

  if (value === undefined) {
    return undefined;
  }

  if (typeof value !== "string" || value.trim() === "") {
    throw new Error(`Task file ${filePath} has invalid optional "${key}" string`);
  }

  return value;
}

function readOptionalStringArray(
  object: JsonObject,
  key: string,
  filePath: string,
): string[] | undefined {
  const value = object[key];

  if (value === undefined) {
    return undefined;
  }

  if (!Array.isArray(value) || value.some((item) => typeof item !== "string")) {
    throw new Error(`Task file ${filePath} has invalid optional "${key}" string array`);
  }

  return value;
}
