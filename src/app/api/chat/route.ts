import { reply } from "@/lib/chat/answer";
import { maxHistory, maxQuestion, type ChatMessage } from "@/lib/chat/types";

export const maxDuration = 45;
const maxBody = 64000;
const requests = new Map<string, number>();
let minute = -1;
let total = 0;

// A bounded per-instance allowance for the public endpoint. Vercel supplies the client IP.
function allowed(request: Request) {
  const now = Math.floor(Date.now() / 60000);
  if (minute !== now) {
    requests.clear();
    total = 0;
    minute = now;
  }
  const ip = request.headers.get("x-vercel-forwarded-for")?.split(",")[0].trim() || "local";
  const count = requests.get(ip) ?? 0;
  if (count >= 10 || total >= 120) return false;
  requests.set(ip, count + 1);
  total++;
  return true;
}

function json(body: unknown, status = 200) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store", ...(status === 429 ? { "Retry-After": "60" } : {}) } });
}

async function readBody(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return null;
  const chunks: Uint8Array[] = [];
  let length = 0;
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    length += value.length;
    if (length > maxBody) {
      await reader.cancel();
      throw new RangeError();
    }
    chunks.push(value);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

function isMessage(value: unknown, index: number): value is ChatMessage {
  if (!value || typeof value !== "object" || !("role" in value) || !("content" in value)) return false;
  return value.role === (index % 2 ? "assistant" : "user") && typeof value.content === "string"
    && value.content.length <= (value.role === "user" ? maxQuestion : 4000);
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  // Next can construct request.url with an internal hostname behind a proxy.
  const visitorOrigin = origin ? URL.parse(origin) : null;
  if (origin && (!visitorOrigin || !["https:", "http:"].includes(visitorOrigin.protocol) || visitorOrigin.host !== request.headers.get("host"))) {
    return json({ error: "Use the chat on this website." }, 403);
  }
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json") return json({ error: "Send JSON." }, 415);
  let body;
  try {
    body = await readBody(request);
  } catch (error) {
    return json({ error: "Couldn’t read the question." }, error instanceof RangeError ? 413 : 400);
  }
  const question = typeof body?.question === "string" ? body.question.trim() : "";
  const history = body?.history ?? [];
  if (!question || question.length > maxQuestion || !Array.isArray(history) || history.length > maxHistory || history.length % 2 || !history.every(isMessage)) {
    return json({ error: "Enter a shorter question or start a new conversation." }, 400);
  }
  if (!allowed(request)) return json({ error: "Please wait a minute before asking another question." }, 429);
  return json(await reply(question, history, request.signal));
}
