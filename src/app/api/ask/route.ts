import {
  ApiError,
  FinishReason,
  GoogleGenAI,
  ThinkingLevel,
  type Content,
  type GenerateContentConfig,
  type GenerateContentResponse,
} from "@google/genai";
import { NextRequest, NextResponse } from "next/server";
import { ASK_SYSTEM_PROMPT } from "@/lib/ask-knowledge";
import { clientIp, createRateLimiter } from "@/lib/rate-limit";
import { ASK_LIMITS } from "@/lib/limits";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Candidate = { model: string; config: GenerateContentConfig };

/**
 * Tried in order. If a model errors (quota, overload) or doesn't start answering
 * within FIRST_CHUNK_TIMEOUT_MS, the next one is used. Fast Flash models only:
 * the newest Flash is often overloaded/slow on the free tier.
 * GEMINI_MODEL (optional) is tried first.
 */
const CANDIDATES: Candidate[] = [
  ...(process.env.GEMINI_MODEL ? [{ model: process.env.GEMINI_MODEL, config: {} }] : []),
  { model: "gemini-3.5-flash", config: { thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL } } },
  { model: "gemini-3.5-flash-lite", config: { thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL } } },
  { model: "gemini-3.1-flash-lite", config: {} },
];
const FIRST_CHUNK_TIMEOUT_MS = 12_000;
/** Hard cap on a whole answer, so a stalled upstream stream can't hang the function. */
const TOTAL_STREAM_TIMEOUT_MS = 60_000;
/** Request bodies are a handful of short messages; anything bigger is rejected. */
const MAX_BODY_BYTES = 32_000;

const limiter = createRateLimiter({ windowMs: 10 * 60 * 1000, max: 12 });

let client: GoogleGenAI | null = null;
function getClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  client ??= new GoogleGenAI({ apiKey });
  return client;
}

type ChatMessage = { role: "user" | "assistant"; content: string };

function sanitize(body: unknown): ChatMessage[] | null {
  if (!body || typeof body !== "object" || !Array.isArray((body as { messages?: unknown }).messages)) {
    return null;
  }
  // Only the most recent turns are ever used; don't iterate a huge array.
  const raw = (body as { messages: unknown[] }).messages.slice(-ASK_LIMITS.historyMessages * 4);
  const msgs: ChatMessage[] = [];
  for (const m of raw) {
    if (!m || typeof m !== "object") return null;
    const { role, content } = m as { role?: unknown; content?: unknown };
    if ((role !== "user" && role !== "assistant") || typeof content !== "string") return null;
    const text = content.trim().slice(0, ASK_LIMITS.messageChars);
    if (!text) continue;
    // merge consecutive same-role turns
    const prev = msgs[msgs.length - 1];
    if (prev && prev.role === role) prev.content = `${prev.content}\n\n${text}`.slice(0, ASK_LIMITS.messageChars);
    else msgs.push({ role, content: text });
  }
  let recent = msgs.slice(-ASK_LIMITS.historyMessages);
  while (recent.length && recent[0].role !== "user") recent = recent.slice(1);
  if (!recent.length || recent[recent.length - 1].role !== "user") return null;
  return recent;
}

const toGemini = (msgs: ChatMessage[]): Content[] =>
  msgs.map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] }));

const BLOCKED = new Set<string>([
  FinishReason.SAFETY,
  FinishReason.BLOCKLIST,
  FinishReason.PROHIBITED_CONTENT,
  FinishReason.SPII,
  FinishReason.RECITATION,
]);

const REFUSAL_TEXT =
  "Sorry, I can't help with that one. I can answer questions about Nitin's work, skills and experience, or you can reach him via the [contact form](/#contact).";

export async function POST(request: NextRequest) {
  const ai = getClient();
  if (!ai) {
    return NextResponse.json({ error: "The assistant is offline right now." }, { status: 503 });
  }

  const limit = limiter(clientIp(request.headers));
  if (!limit.ok) {
    return NextResponse.json(
      { error: "You've asked a lot of questions. Please try again in a few minutes." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } },
    );
  }

  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) {
    return NextResponse.json({ error: "Request too large." }, { status: 413 });
  }
  const rawBody = await request.text().catch(() => "");
  if (rawBody.length > MAX_BODY_BYTES) {
    return NextResponse.json({ error: "Request too large." }, { status: 413 });
  }
  let parsed: unknown = null;
  try {
    parsed = JSON.parse(rawBody);
  } catch {
    /* invalid JSON → handled below */
  }
  const messages = sanitize(parsed);
  if (!messages) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Find a model that starts answering; only then start the HTTP response,
  // so quota/overload errors become proper statuses instead of a broken stream.
  const contents = toGemini(messages);
  let opened: Awaited<ReturnType<typeof openStream>> | null = null;
  let lastError: unknown = null;
  for (const candidate of CANDIDATES) {
    if (request.signal.aborted) return new NextResponse(null, { status: 499 });
    try {
      opened = await openStream(ai, candidate, contents, request.signal);
      break;
    } catch (error) {
      lastError = error;
      if (request.signal.aborted) break; // visitor left; not a model failure
      console.warn(`[ask] ${candidate.model} failed:`, describe(error));
    }
  }
  if (!opened) {
    if (request.signal.aborted) return new NextResponse(null, { status: 499 });
    const busy = lastError instanceof ApiError && [429, 500, 503].includes(lastError.status);
    return NextResponse.json(
      {
        error: busy
          ? "The assistant is busy right now. Please try again in a minute."
          : "The assistant couldn't answer right now.",
      },
      { status: busy ? 429 : 502 },
    );
  }
  const { model, first, iterator, abort } = opened;

  const encoder = new TextEncoder();
  let cancelled = false;
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      let sentText = false;
      let blocked = false;
      let timedOut = false;
      const totalTimer = setTimeout(() => {
        timedOut = true;
        abort();
      }, TOTAL_STREAM_TIMEOUT_MS);
      try {
        const handle = (chunk: GenerateContentResponse) => {
          const text = chunk.text;
          if (text) {
            sentText = true;
            controller.enqueue(encoder.encode(text));
          }
          const reason = chunk.candidates?.[0]?.finishReason;
          if ((reason && BLOCKED.has(reason)) || chunk.promptFeedback?.blockReason) blocked = true;
          if (process.env.NODE_ENV !== "production" && chunk.usageMetadata && reason) {
            const u = chunk.usageMetadata;
            console.log(
              `[ask] ${model} prompt=${u.promptTokenCount ?? 0} cached=${u.cachedContentTokenCount ?? 0} out=${u.candidatesTokenCount ?? 0}`,
            );
          }
        };
        if (first) handle(first);
        for (let r = await iterator.next(); !r.done; r = await iterator.next()) handle(r.value);
        if (blocked || !sentText) {
          controller.enqueue(encoder.encode((sentText ? "\n\n" : "") + REFUSAL_TEXT));
        }
      } catch (error) {
        if (!request.signal.aborted && !cancelled) {
          if (!timedOut) console.error("[ask] stream error", error);
          try {
            controller.enqueue(encoder.encode("\n\n(The answer was cut off. Please try again.)"));
          } catch {
            /* stream already closed */
          }
        }
      } finally {
        clearTimeout(totalTimer);
        abort();
        try {
          controller.close();
        } catch {
          /* already closed or cancelled by the client */
        }
      }
    },
    cancel() {
      // Client went away: stop pulling tokens from the model.
      cancelled = true;
      abort();
    },
  });

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Accel-Buffering": "no",
    },
  });
}

/** Opens a stream and waits for its first chunk (with a timeout). Throws on failure. */
async function openStream(ai: GoogleGenAI, candidate: Candidate, contents: Content[], signal: AbortSignal) {
  const controller = new AbortController();
  const onAbort = () => controller.abort();
  signal.addEventListener("abort", onAbort, { once: true });
  const timer = setTimeout(() => controller.abort(), FIRST_CHUNK_TIMEOUT_MS);
  try {
    const stream = await ai.models.generateContentStream({
      model: candidate.model,
      contents,
      config: {
        ...candidate.config,
        systemInstruction: ASK_SYSTEM_PROMPT,
        maxOutputTokens: 2048,
        abortSignal: controller.signal,
      },
    });
    const iterator = stream[Symbol.asyncIterator]();
    const r = await iterator.next();
    clearTimeout(timer);
    const abort = () => {
      signal.removeEventListener("abort", onAbort);
      controller.abort();
    };
    return { model: candidate.model, first: r.done ? null : r.value, iterator, abort };
  } catch (error) {
    clearTimeout(timer);
    signal.removeEventListener("abort", onAbort);
    if (controller.signal.aborted && !signal.aborted) {
      throw new Error(`no response within ${FIRST_CHUNK_TIMEOUT_MS / 1000}s`);
    }
    throw error;
  }
}

function describe(error: unknown): string {
  if (error instanceof ApiError) return `${error.status} ${String(error.message).slice(0, 160)}`;
  return error instanceof Error ? error.message : String(error);
}
