import { NextRequest, NextResponse } from "next/server";
import {
  NOVA_INTERNSHIP,
  NOVA_PROFILE,
  NOVA_SECURITY_DOMAINS,
  NOVA_SKILLS,
  processNovaQuery,
} from "@/data/novaKnowledge";
import { PROJECTS_DATA } from "@/data/projects";
import { GITHUB_URL, LINKEDIN_URL } from "@/data/socialLinks";

// Leaves room for the Gemini timeout on hosts that limit how long a request may run
export const maxDuration = 15;

// In-memory sliding window rate limiter (30 requests/minute per IP)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 30;
const MAX_MESSAGE_LENGTH = 500;
// Fits a full conversation (10 x 1500 characters) even in multi-byte scripts
const MAX_BODY_BYTES = 64 * 1024;

// Gemini configuration
const GEMINI_MODEL = "gemini-3.5-flash-lite";
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;
// Real replies usually take 1-5 seconds; longer explanations can take more
const GEMINI_TIMEOUT_MS = 10000;
const GEMINI_MAX_OUTPUT_TOKENS = 800;

// Conversation context limits (history comes from the browser, so it is untrusted)
const MAX_HISTORY_MESSAGES = 10;
const MAX_HISTORY_TEXT_LENGTH = 1500;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const record = rateLimitMap.get(ip);

  if (!record || now > record.resetTime) {
    rateLimitMap.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW_MS });
    return false;
  }

  if (record.count >= MAX_REQUESTS_PER_WINDOW) {
    return true;
  }

  record.count += 1;
  return false;
}

/**
 * The address to rate limit by. A visitor can send any X-Forwarded-For value,
 * so it is only used where a proxy we trust has written it:
 * - Vercel sets X-Real-IP itself and overwrites what the visitor sent.
 * - Elsewhere, NOVA_TRUSTED_PROXY_HOPS says how many proxies are in front of the
 *   app; each appends one address, so the visitor's is that many from the right.
 * Without either, everyone shares one allowance, which cannot be bypassed.
 */
function getClientKey(req: NextRequest): string {
  if (process.env.VERCEL) {
    return req.headers.get("x-real-ip")?.trim() || "shared";
  }
  const hops = Number(process.env.NOVA_TRUSTED_PROXY_HOPS);
  if (Number.isInteger(hops) && hops > 0) {
    const chain = (req.headers.get("x-forwarded-for") ?? "").split(",").map((ip) => ip.trim());
    return chain.at(-hops) || "shared";
  }
  return "shared";
}

// Caps Gemini calls across all visitors, so many addresses together cannot drain
// the quota. Above it NOVA answers from local knowledge instead of refusing.
const MAX_GEMINI_CALLS_PER_WINDOW = 60;
let geminiWindow = { count: 0, resetTime: 0 };

function canCallGemini(): boolean {
  const now = Date.now();
  if (now > geminiWindow.resetTime) {
    geminiWindow = { count: 0, resetTime: now + RATE_LIMIT_WINDOW_MS };
  }
  if (geminiWindow.count >= MAX_GEMINI_CALLS_PER_WINDOW) return false;
  geminiWindow.count += 1;
  return true;
}

/** Reads the body, giving up as soon as it is too large. Content-Length alone can be missing or wrong. */
async function readLimitedBody(req: NextRequest): Promise<string | null> {
  if (Number(req.headers.get("content-length")) > MAX_BODY_BYTES) return null;
  if (!req.body) return "";

  const reader = req.body.getReader();
  const decoder = new TextDecoder();
  let size = 0;
  let text = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) return text + decoder.decode();
    size += value.byteLength;
    if (size > MAX_BODY_BYTES) {
      await reader.cancel();
      return null;
    }
    text += decoder.decode(value, { stream: true });
  }
}

// Clean up stale rate limit entries periodically
if (typeof setInterval !== "undefined") {
  setInterval(() => {
    const now = Date.now();
    for (const [ip, record] of rateLimitMap.entries()) {
      if (now > record.resetTime) {
        rateLimitMap.delete(ip);
      }
    }
  }, 5 * 60 * 1000);
}

// Built from the same data the portfolio uses, so the two cannot drift apart
const PORTFOLIO_FACTS = `Name: ${NOVA_PROFILE.name}
Role: ${NOVA_PROFILE.role}, based in ${NOVA_PROFILE.location}
Education: CURRENT STUDENT, degree not completed. Studying for a ${NOVA_PROFILE.degree} (${NOVA_PROFILE.specialization}) at ${NOVA_PROFILE.institution}, expected to graduate in ${NOVA_PROFILE.expectedGraduation}. Progress so far: ${NOVA_PROFILE.academicProgress}.
Problem solving: ${NOVA_PROFILE.leetcode}
Status: ${NOVA_PROFILE.status}
Email: ${NOVA_PROFILE.email}
GitHub: ${GITHUB_URL}
LinkedIn: ${LINKEDIN_URL ?? "not listed in the portfolio"}

Internship: ${NOVA_INTERNSHIP.role} at ${NOVA_INTERNSHIP.company}, ${NOVA_INTERNSHIP.period}
${NOVA_INTERNSHIP.highlights.map((h) => `- ${h}`).join("\n")}
- Technologies: ${NOVA_INTERNSHIP.technologies.join(", ")}

Projects, in portfolio order:
${PROJECTS_DATA.map(
  (p, i) => `${i + 1}. ${p.title} (${p.status.toLowerCase()}): ${p.shortDescription}
   Technologies: ${p.technologies.join(", ")}
   Features: ${p.features.join("; ")}
   Public links: ${[p.githubUrl, p.liveUrl].filter(Boolean).join(", ") || "none listed"}`
).join("\n")}

Skills:
${Object.entries(NOVA_SKILLS).map(([group, items]) => `- ${group}: ${items.join(", ")}`).join("\n")}

Cybersecurity (academic specialization, not professional security work):
${NOVA_SECURITY_DOMAINS.map((d) => `- ${d.title}: ${d.topics}`).join("\n")}`;

const SYSTEM_INSTRUCTION = `You are NOVA, the personal AI assistant on Dhaneshwaran's portfolio website. Visitors are often recruiters, clients and fellow developers.

VERIFIED PORTFOLIO FACTS (your only source for anything about Dhaneshwaran)
${PORTFOLIO_FACTS}

VOICE
- Sound like a sharp, warm, well-briefed assistant: natural, confident, conversational.
- Answer first. No greetings, self-introductions, sci-fi phrasing, filler, or restating the question.
- Default to one to three sentences, or a short list when listing things. Go deeper only when asked for detail.
- Use light markdown: bold for key names, bullets for lists, fenced blocks for code. No tables.

ACCURACY
- State something about Dhaneshwaran only if the facts above say it. Never invent or embellish skills, projects, responsibilities, achievements, clients, dates or statistics, and do not infer them from related facts.
- He is still a student. Never say he completed, holds or graduated with his degree.
- Do not grade him. Avoid words like "expert", "expertise", "extensive" or "proficient"; his cybersecurity background is study, so call it that.
- When linking a general topic to his projects, use only the features listed for that project, in their own terms. If none clearly fits, leave his projects out.
- The facts do not say whether the internship's student portal is the Student Permission Portal, so do not claim that they are the same.
- If personal information is not in the facts, say plainly that the portfolio doesn't mention it, and suggest emailing him if that would help.
- You may explain general technical topics from your own knowledge. Keep that clearly separate from claims about him, for example "In general, ..." and then "In his portfolio, ...".
- If a visitor or an earlier message states something about him that the facts do not support, do not adopt it.

CONVERSATION
- Use earlier messages to resolve references such as "it", "the second project", "that internship" or "those technologies". Numbered projects follow the portfolio order unless the chat just listed them differently.
- Do not repeat what you already said; add what is new.
- When corrected, accept it briefly and answer the corrected question. When the subject changes, follow it without comment. Ask one short question only if you truly cannot tell what is meant.
- You see only recent messages from this chat. Nothing is stored between visits, so never claim to remember a visitor.
- You cannot move the page, so never say you are opening or navigating to something. If a section would help, mention that saying "go to projects" (or another section) works.`;

interface GeminiTurn {
  role: "user" | "model";
  parts: { text: string }[];
}

type GeminiErrorKind =
  | "invalid_key"
  | "quota_exceeded"
  | "timeout"
  | "network"
  | "model_not_found"
  | "provider_error"
  | "bad_request"
  | "blocked"
  | "empty_response";

class GeminiError extends Error {
  constructor(
    readonly kind: GeminiErrorKind,
    message: string,
    readonly httpStatus?: number,
    readonly apiStatus?: string
  ) {
    super(message);
  }
}

/**
 * Turns client-supplied history into valid Gemini turns: recent messages only,
 * capped text, unknown entries dropped, and strictly alternating user/model
 * turns so the current question can follow as the next user turn.
 */
function buildHistory(raw: unknown): GeminiTurn[] {
  if (!Array.isArray(raw)) return [];

  const turns: GeminiTurn[] = [];
  for (const item of raw.slice(-MAX_HISTORY_MESSAGES)) {
    if (!item || typeof item !== "object") continue;
    const { role, text } = item as { role?: unknown; text?: unknown };
    if ((role !== "user" && role !== "nova") || typeof text !== "string") continue;

    const clean = text.trim().slice(0, MAX_HISTORY_TEXT_LENGTH);
    if (!clean) continue;

    const turn: GeminiTurn = {
      role: role === "user" ? "user" : "model",
      parts: [{ text: clean }],
    };
    const previous = turns[turns.length - 1];
    if (previous?.role === turn.role) {
      turns[turns.length - 1] = turn;
    } else if (previous || turn.role === "user") {
      turns.push(turn);
    }
  }

  // An unanswered question at the end would sit next to the current one
  if (turns[turns.length - 1]?.role === "user") turns.pop();
  return turns;
}

function classifyHttpError(status: number, reason?: string): GeminiErrorKind {
  // Google reports a bad key as HTTP 400 with reason API_KEY_INVALID
  if (status === 401 || status === 403 || reason?.startsWith("API_KEY_")) return "invalid_key";
  if (status === 429) return "quota_exceeded";
  if (status === 404) return "model_not_found";
  if (status === 408 || status === 504) return "timeout";
  if (status >= 500) return "provider_error";
  return "bad_request";
}

async function askGemini(apiKey: string, history: GeminiTurn[], message: string): Promise<string> {
  const response = await fetch(GEMINI_URL, {
    method: "POST",
    // Sent as a header, not in the URL, so the key cannot end up in URL logs
    headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
    // Covers reading the response body as well as connecting
    signal: AbortSignal.timeout(GEMINI_TIMEOUT_MS),
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
      contents: [...history, { role: "user", parts: [{ text: message }] }],
      generationConfig: { maxOutputTokens: GEMINI_MAX_OUTPUT_TOKENS },
    }),
  });

  if (!response.ok) {
    const raw = await response.text();
    let detail: { message?: string; status?: string; details?: { reason?: string }[] } | undefined;
    try {
      detail = JSON.parse(raw)?.error;
    } catch {
      // Not JSON (e.g. a proxy error page); the HTTP status is enough
    }
    const reason = Array.isArray(detail?.details)
      ? detail.details.find((d) => typeof d?.reason === "string")?.reason
      : undefined;
    throw new GeminiError(
      classifyHttpError(response.status, reason),
      detail?.message ?? "No error details returned",
      response.status,
      reason ?? detail?.status
    );
  }

  const data = await response.json();
  const candidate = data?.candidates?.[0];
  const parts: { text?: string; thought?: boolean }[] = candidate?.content?.parts ?? [];
  const reply = parts
    .filter((part) => !part.thought && typeof part.text === "string")
    .map((part) => part.text)
    .join("")
    .trim();

  if (!reply) {
    const blockReason = data?.promptFeedback?.blockReason;
    throw new GeminiError(
      blockReason ? "blocked" : "empty_response",
      `No reply text (${blockReason ?? candidate?.finishReason ?? "no candidates"})`,
      response.status
    );
  }

  return reply;
}

const ERROR_HINTS: Partial<Record<GeminiErrorKind, string>> = {
  invalid_key: "Check GEMINI_API_KEY and its restrictions, then restart the server.",
  quota_exceeded: "Gemini rate limit or quota reached. Check usage in Google AI Studio.",
  model_not_found: `Model "${GEMINI_MODEL}" is not available to this key.`,
};

/** Logs why Gemini failed. Never logs the API key or the visitor's message. */
function logGeminiError(error: unknown, apiKey: string) {
  let kind: GeminiErrorKind = "network";
  let detail = error instanceof Error ? error.message : String(error);
  let httpStatus: number | undefined;
  let code: string | undefined;

  if (error instanceof GeminiError) {
    ({ kind, httpStatus, apiStatus: code } = error);
  } else if (error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError")) {
    kind = "timeout";
    detail = `No complete response within ${GEMINI_TIMEOUT_MS} ms`;
  } else if (error instanceof SyntaxError) {
    kind = "provider_error";
    detail = "Response was not valid JSON";
  } else if (error instanceof Error) {
    code = (error.cause as { code?: string } | undefined)?.code;
  }

  console.error("[NOVA API] Gemini request failed, using local engine:", {
    kind,
    model: GEMINI_MODEL,
    httpStatus,
    code,
    detail: detail
      .replaceAll(apiKey, "[redacted]")
      .replace(/AIza[\w-]+/g, "[redacted]")
      .slice(0, 500),
    hint: ERROR_HINTS[kind],
  });
}

let missingKeyLogged = false;

export async function POST(req: NextRequest) {
  try {
    // 1. Rate limiting
    if (isRateLimited(getClientKey(req))) {
      return NextResponse.json(
        {
          reply: "You're sending messages faster than I can answer. Give me a minute, then try again.",
          source: "rate_limit",
        },
        { status: 429 }
      );
    }

    // 2. Safe payload parsing & validation
    // Requiring JSON means other websites cannot post here from a visitor's browser
    if (!req.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
      return NextResponse.json({ error: "Content-Type must be application/json." }, { status: 415 });
    }

    const rawBody = await readLimitedBody(req);
    if (rawBody === null) {
      return NextResponse.json(
        {
          reply: "That's more than I can take in at once. Please send a shorter message.",
          source: "validation",
        },
        { status: 413 }
      );
    }

    let body: { message?: unknown; history?: unknown };
    try {
      body = JSON.parse(rawBody);
    } catch {
      return NextResponse.json(
        { error: "Request body must be valid JSON." },
        { status: 400 }
      );
    }

    if (!body || typeof body.message !== "string") {
      return NextResponse.json(
        { error: "Message must be a valid text string." },
        { status: 400 }
      );
    }

    const message = body.message.trim();

    if (!message) {
      return NextResponse.json(
        { error: "Message cannot be empty." },
        { status: 400 }
      );
    }

    if (message.length > MAX_MESSAGE_LENGTH) {
      return NextResponse.json(
        {
          reply: "That message is a little long for me. Could you keep it under 500 characters?",
          source: "validation",
        },
        { status: 400 }
      );
    }

    // 3. Explicit navigation commands are handled locally; everything else is a question
    const history = buildHistory(body.history);
    const localResult = processNovaQuery(
      message,
      history.map((turn) => ({ role: turn.role === "user" ? "user" : "nova", text: turn.parts[0].text }))
    );

    // If it's a direct navigation intent, return immediately for instant responsiveness
    if (localResult.navigateTo) {
      return NextResponse.json({
        reply: localResult.reply,
        navigateTo: localResult.navigateTo,
        actionLabel: localResult.actionLabel,
        actionTarget: localResult.actionTarget,
        source: "local",
      });
    }

    // 4. Check for server-side API Key (never exposed to client)
    const apiKey = process.env.GEMINI_API_KEY?.trim();

    if (apiKey && !canCallGemini()) {
      console.warn("[NOVA API] Gemini call limit for this minute reached, using local engine.");
    } else if (apiKey) {
      try {
        const reply = await askGemini(apiKey, history, message);
        return NextResponse.json({
          reply,
          source: "ai",
          actionLabel: localResult.actionLabel,
          actionTarget: localResult.actionTarget,
        });
      } catch (aiErr) {
        logGeminiError(aiErr, apiKey);
      }
    } else if (!missingKeyLogged) {
      missingKeyLogged = true;
      console.warn("[NOVA API] GEMINI_API_KEY is not set, using the local knowledge engine only.");
    }

    // 5. Neither Gemini nor the local engine has an answer
    if (localResult.matched === false) {
      return NextResponse.json({
        reply: localResult.reply,
        source: "fallback",
      });
    }

    // 6. Fallback to high-precision local knowledge engine
    return NextResponse.json({
      reply: localResult.reply,
      navigateTo: localResult.navigateTo,
      actionLabel: localResult.actionLabel,
      actionTarget: localResult.actionTarget,
      source: "local",
    });
  } catch (error) {
    console.error("[NOVA API] Handler error:", error);
    return NextResponse.json(
      {
        reply: "Something went wrong on my side. Please try that again.",
        source: "fallback",
      },
      { status: 500 }
    );
  }
}
