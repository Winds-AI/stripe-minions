type Env = {
  SLACK_BOT_TOKEN: string;
  SLACK_SIGNING_SECRET: string;
};

type SlackEventEnvelope = {
  type?: string;
  challenge?: string;
  event?: {
    type?: string;
    channel?: string;
    ts?: string;
    thread_ts?: string;
    text?: string;
  };
};

const HELLO_WORLD = "Hello world from Banaaanans!";
const SIGNATURE_VERSION = "v0";
const FIVE_MINUTES_IN_SECONDS = 60 * 5;

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    if (request.method === "GET" && url.pathname === "/health") {
      return json({ ok: true });
    }

    if (request.method !== "POST") {
      return new Response("Not found", { status: 404 });
    }

    const rawBody = await request.text();
    const isVerified = await verifySlackRequest(request, rawBody, env.SLACK_SIGNING_SECRET);
    if (!isVerified) {
      return new Response("Invalid Slack signature", { status: 401 });
    }

    if (url.pathname === "/slack/events") {
      return handleSlackEvents(rawBody, env, ctx);
    }

    if (url.pathname === "/slack/commands") {
      return handleSlackCommand(rawBody);
    }

    if (url.pathname === "/slack/interactions") {
      return json({ text: HELLO_WORLD });
    }

    return new Response("Not found", { status: 404 });
  },
};

async function handleSlackEvents(rawBody: string, env: Env, ctx: ExecutionContext): Promise<Response> {
  const payload = JSON.parse(rawBody) as SlackEventEnvelope;

  if (payload.type === "url_verification" && payload.challenge) {
    return json({ challenge: payload.challenge });
  }

  if (payload.event?.type === "app_mention" && payload.event.channel) {
    // Acknowledge Slack immediately, then post the actual message asynchronously.
    ctx.waitUntil(replyToSlackEvent(payload.event, env.SLACK_BOT_TOKEN));
  }

  return json({ ok: true });
}

function handleSlackCommand(rawBody: string): Response {
  const form = new URLSearchParams(rawBody);
  const command = form.get("command");

  if (command !== "/banaaanans") {
    return json({ text: `Unknown command: ${command ?? "missing"}` }, 400);
  }

  return json({
    response_type: "in_channel",
    text: HELLO_WORLD,
  });
}

async function replyToSlackEvent(
  event: NonNullable<SlackEventEnvelope["event"]>,
  botToken: string,
): Promise<void> {
  if (!event.channel) {
    return;
  }

  const response = await fetch("https://slack.com/api/chat.postMessage", {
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

  const result = await response.json<{ ok: boolean; error?: string }>();
  if (!result.ok) {
    throw new Error(`Slack chat.postMessage failed: ${result.error ?? "unknown_error"}`);
  }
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

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
    },
  });
}
