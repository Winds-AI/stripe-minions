import "dotenv/config";
import { appendFile } from "node:fs/promises";
import { Daytona, Image } from "@daytona/sdk";

const snapshotPrefix = "stripe-minions-codex";
const codexRepoUrl = "https://github.com/openai/codex.git";
const codexMainRefUrl = "https://api.github.com/repos/openai/codex/git/ref/heads/main";
const codexDir = "/root/codex";
const resources = { cpu: 2, memory: 4, disk: 10 };
const smokeSandboxCount = readPositiveIntegerEnv("SNAPSHOT_SMOKE_SANDBOX_COUNT", 1);

type CommandResult = {
  exitCode?: number;
  output: string;
};

async function main(): Promise<void> {
  const daytona = new Daytona();
  const codexSha = await getCodexMainSha();
  const codexShortSha = codexSha.slice(0, 7);
  const snapshotName = `${snapshotPrefix}-${formatTimestamp(new Date())}-${codexShortSha}`;
  let snapshot: Awaited<ReturnType<typeof daytona.snapshot.create>> | undefined;

  console.log(`Creating Daytona snapshot ${snapshotName} for openai/codex ${codexShortSha}`);
  snapshot = await daytona.snapshot.create(
    {
      name: snapshotName,
      image: buildCodexImage(codexSha),
      resources,
    },
    { timeout: 0 },
  );

  console.log(`Snapshot ${snapshot.name} is ${snapshot.state}`);

  try {
    const smokeResults = await smokeTestSnapshot(daytona, snapshotName, codexSha, smokeSandboxCount);
    console.log(`Snapshot smoke test passed in ${smokeResults.length} sandbox(es)`);
    for (const [index, smoke] of smokeResults.entries()) {
      console.log(`Smoke sandbox ${index + 1}:\n${smoke.output}`);
    }
  } catch (error) {
    if (snapshot) {
      await daytona.snapshot.delete(snapshot);
    }
    throw error;
  }

  await writeGithubOutput("snapshot_name", snapshotName);
  await writeGithubOutput("codex_sha", codexSha);
  console.log(`Created and verified snapshot: ${snapshotName}`);
}

async function getCodexMainSha(): Promise<string> {
  const response = await fetch(codexMainRefUrl, {
    headers: {
      Accept: "application/vnd.github+json",
      "User-Agent": "stripe-minions-snapshot-refresh",
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to read openai/codex main ref: ${response.status} ${response.statusText}`);
  }

  const payload: unknown = await response.json();
  const sha = readNestedString(payload, ["object", "sha"]);

  if (!/^[a-f0-9]{40}$/i.test(sha)) {
    throw new Error("GitHub returned an invalid openai/codex main SHA");
  }

  return sha;
}

async function smokeTestSnapshot(
  daytona: Daytona,
  snapshotName: string,
  codexSha: string,
  count: number,
): Promise<CommandResult[]> {
  const results: CommandResult[] = [];

  for (let index = 0; index < count; index += 1) {
    results.push(await smokeTestOneSandbox(daytona, snapshotName, codexSha));
  }

  return results;
}

async function smokeTestOneSandbox(daytona: Daytona, snapshotName: string, codexSha: string): Promise<CommandResult> {
  let sandbox: Awaited<ReturnType<Daytona["create"]>> | undefined;

  try {
    sandbox = await daytona.create({ snapshot: snapshotName }, { timeout: 180 });
    // Snapshot smoke verifies the pinned baseline only. The per-agent runner
    // will fetch latest main before starting Pi for a real task.
    const smoke = await run(
      sandbox,
      [
        "set -e",
        "pi --version",
        `test -d ${codexDir}/.git`,
        `cd ${codexDir}`,
        `test "$(git config --get remote.origin.url)" = "${codexRepoUrl}"`,
        `test "$(git rev-parse HEAD)" = "${codexSha}"`,
        `test "$(git rev-parse origin/main)" = "${codexSha}"`,
        `test -z "$(git status --short)"`,
      ].join(" && "),
    );

    if (smoke.exitCode !== 0) {
      throw new Error(`Snapshot smoke test failed: ${smoke.output}`);
    }

    return smoke;
  } finally {
    if (sandbox) {
      await daytona.delete(sandbox);
    }
  }
}

function buildCodexImage(codexSha: string): Image {
  return Image.base("node:24-bookworm")
    .runCommands(
      "echo 'debconf debconf/frontend select Noninteractive' | debconf-set-selections",
      "apt-get update && apt-get install -y git ca-certificates zsh && rm -rf /var/lib/apt/lists/*",
      "npm install -g @mariozechner/pi-coding-agent",
      `mkdir -p ${codexDir}`,
      `cd ${codexDir} && git init && git remote add origin ${codexRepoUrl}`,
      `cd ${codexDir} && git fetch --no-tags origin ${codexSha}:refs/remotes/origin/main`,
      `cd ${codexDir} && git checkout --detach ${codexSha}`,
      "pi --version",
    )
    .workdir(codexDir);
}

function readNestedString(value: unknown, path: string[]): string {
  let current = value;

  for (const key of path) {
    if (!current || typeof current !== "object" || Array.isArray(current)) {
      throw new Error(`GitHub response missing ${path.join(".")}`);
    }

    current = (current as Record<string, unknown>)[key];
  }

  if (typeof current !== "string") {
    throw new Error(`GitHub response missing ${path.join(".")}`);
  }

  return current;
}

function readPositiveIntegerEnv(name: string, fallback: number): number {
  const raw = process.env[name];
  if (!raw) {
    return fallback;
  }

  const parsed = Number.parseInt(raw, 10);
  if (!Number.isInteger(parsed) || parsed < 1) {
    throw new Error(`${name} must be a positive integer`);
  }

  return parsed;
}

async function run(
  sandbox: Awaited<ReturnType<Daytona["create"]>>,
  command: string,
): Promise<CommandResult> {
  const response = await sandbox.process.executeCommand(command, undefined, undefined, 300);

  return {
    exitCode: response.exitCode,
    output: String(response.result ?? "").trim(),
  };
}

async function writeGithubOutput(key: string, value: string): Promise<void> {
  const outputPath = process.env.GITHUB_OUTPUT;
  if (!outputPath) {
    return;
  }

  await appendFile(outputPath, `${key}=${value}\n`, "utf8");
}

function formatTimestamp(date: Date): string {
  const iso = date.toISOString();
  return `${iso.slice(0, 10)}-${iso.slice(11, 13)}${iso.slice(14, 16)}`;
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(message);
  process.exitCode = 1;
});
