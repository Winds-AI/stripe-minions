type Env = {
  SLACK_BOT_TOKEN: string;
  SLACK_SIGNING_SECRET: string;
};

type SlackEventEnvelope = {
  type?: string;
  challenge?: string;
  event_id?: string;
  event?: {
    type?: string;
    channel?: string;
    ts?: string;
    thread_ts?: string;
    text?: string;
    subtype?: string;
    bot_id?: string;
  };
};

type SlackSlashCommand = {
  command: string;
  text: string;
  response_url: string;
  trigger_id: string;
  user_id: string;
  channel_id: string;
  team_id: string;
  api_app_id?: string;
  ssl_check?: string;
};

type SlackPostMessageResponse = {
  ok: boolean;
  error?: string;
  ts?: string;
};

const HELLO_WORLD = "Hello world from Banaaanans!";
const SIGNATURE_VERSION = "v0";
const FIVE_MINUTES_IN_SECONDS = 60 * 5;
const SLACK_API_BASE_URL = "https://slack.com/api";

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    if (request.method === "GET" && url.pathname === "/health") {
      return json({ ok: true });
    }

    if (!isKnownSlackRoute(url.pathname)) {
      return text("Not found", 404);
    }

    if (request.method !== "POST") {
      return text("Method not allowed", 405);
    }

    const rawBody = await request.text();
    const isVerified = await verifySlackRequest(request, rawBody, env.SLACK_SIGNING_SECRET);
    if (!isVerified) {
      return text("Invalid Slack signature", 401, { "x-slack-no-retry": "1" });
    }

    if (url.pathname === "/slack/events") {
      return handleSlackEvents(request, rawBody, env, ctx);
    }

    if (url.pathname === "/slack/commands") {
      return handleSlackCommand(rawBody);
    }

    if (url.pathname === "/slack/interactions") {
      return json({ text: HELLO_WORLD });
    }

    return text("Not found", 404);
  },
};

async function handleSlackEvents(
  request: Request,
  rawBody: string,
  env: Env,
  ctx: ExecutionContext,
): Promise<Response> {
  const payload = parseJson<SlackEventEnvelope>(rawBody);
  if (!payload) {
    return text("Invalid JSON payload", 400, { "x-slack-no-retry": "1" });
  }

  if (payload.type === "url_verification" && payload.challenge) {
    return json({ challenge: payload.challenge });
  }

  if (isSlackRetry(request)) {
    return json({ ok: true, retry_ignored: true });
  }

  if (shouldReplyToEvent(payload)) {
    // Slack requires a 2xx response within 3 seconds; waitUntil keeps the reply work off the ack path.
    ctx.waitUntil(replyToSlackEvent(payload.event, env.SLACK_BOT_TOKEN));
  }

  return json({ ok: true });
}

function handleSlackCommand(rawBody: string): Response {
  const command = parseSlashCommand(rawBody);

  if (command.ssl_check === "1") {
    return text("OK");
  }

  if (command.command !== "/banaaanans") {
    return slashResponse(`Unknown command: ${command.command || "missing"}`, "ephemeral");
  }

  return slashResponse(HELLO_WORLD, "in_channel");
}

async function replyToSlackEvent(
  event: NonNullable<SlackEventEnvelope["event"]>,
  botToken: string,
): Promise<void> {
  if (!event.channel) {
    return;
  }

  const response = await fetch(`${SLACK_API_BASE_URL}/chat.postMessage`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${botToken}`,
      "Content-Type": "application/json; charset=utf-8",
    },
    body: JSON.stringify({
      channel: event.channel,
      text: HELLO_WORLD,
      thread_ts: event.thread_ts ?? event.ts,
    }),
  });

  const result = await response.json<SlackPostMessageResponse>();
  if (!result.ok) {
    throw new Error(`Slack chat.postMessage failed: ${result.error ?? "unknown_error"}`);
  }
}

function shouldReplyToEvent(payload: SlackEventEnvelope): payload is SlackEventEnvelope & {
  event: NonNullable<SlackEventEnvelope["event"]> & { channel: string };
} {
  const event = payload.event;

  if (!event?.channel || event.bot_id || event.subtype) {
    return false;
  }

  return event.type === "app_mention";
}

function parseSlashCommand(rawBody: string): SlackSlashCommand {
  const form = new URLSearchParams(rawBody);
  return {
    command: form.get("command") ?? "",
    text: form.get("text") ?? "",
    response_url: form.get("response_url") ?? "",
    trigger_id: form.get("trigger_id") ?? "",
    user_id: form.get("user_id") ?? "",
    channel_id: form.get("channel_id") ?? "",
    team_id: form.get("team_id") ?? "",
    api_app_id: form.get("api_app_id") ?? undefined,
    ssl_check: form.get("ssl_check") ?? undefined,
  };
}

function isSlackRetry(request: Request): boolean {
  return request.headers.has("x-slack-retry-num");
}

function isKnownSlackRoute(pathname: string): boolean {
  return pathname === "/slack/events" ||
    pathname === "/slack/commands" ||
    pathname === "/slack/interactions";
}

async function verifySlackRequest(
  request: Request,
  rawBody: string,
  signingSecret: string,
): Promise<boolean> {
  const timestamp = request.headers.get("x-slack-request-timestamp");
  const slackSignature = request.headers.get("x-slack-signature");

  if (!timestamp || !slackSignature) {
    return false;
  }

  const requestAge = Math.abs(Date.now() / 1000 - Number(timestamp));
  if (!Number.isFinite(requestAge) || requestAge > FIVE_MINUTES_IN_SECONDS) {
    return false;
  }

  const signatureBase = `${SIGNATURE_VERSION}:${timestamp}:${rawBody}`;
  const expectedSignature = `${SIGNATURE_VERSION}=${await hmacSha256(signingSecret, signatureBase)}`;

  return timingSafeEqual(expectedSignature, slackSignature);
}

async function hmacSha256(secret: string, message: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(message));
  return [...new Uint8Array(signature)]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function timingSafeEqual(left: string, right: string): boolean {
  if (left.length !== right.length) {
    return false;
  }

  let difference = 0;
  for (let i = 0; i < left.length; i += 1) {
    difference |= left.charCodeAt(i) ^ right.charCodeAt(i);
  }

  return difference === 0;
}

function parseJson<T>(rawBody: string): T | null {
  try {
    return JSON.parse(rawBody) as T;
  } catch {
    return null;
  }
}

function slashResponse(
  message: string,
  responseType: "ephemeral" | "in_channel",
): Response {
  return json({
    response_type: responseType,
    text: message,
  });
}

function json(body: unknown, status = 200, headers: HeadersInit = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...headers,
    },
  });
}

function text(body: string, status = 200, headers: HeadersInit = {}): Response {
  return new Response(body, {
    status,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      ...headers,
    },
  });
}
