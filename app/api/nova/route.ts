import { NextRequest, NextResponse } from "next/server";
import { processNovaQuery } from "@/data/novaKnowledge";

// In-memory sliding window rate limiter (30 requests/minute per IP)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 30;
const MAX_MESSAGE_LENGTH = 500;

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

const SYSTEM_INSTRUCTION = `You are NOVA, a futuristic holographic AI assistant embedded in the portfolio of Dhaneshwaran.
Dhaneshwaran's Information:
- Role: Full Stack Developer & Cybersecurity undergraduate at Rajalakshmi Engineering College (REC), Chennai (Graduation: 2028).
- Bio: Passionate about building modern, responsive full-stack applications with a defensive computing mindset.
- Skills: Python, C, JavaScript, HTML5, CSS3, Node.js, Express.js, Flask, MySQL, PostgreSQL, SQLite, Git, Linux, Docker, REST APIs, TailwindCSS.
- Internship: Software Developer Intern at Altruisty Innovation (developed Student Permission Portal).
- Projects:
  1. Student Permission Portal (Flask, Python, SQLite)
  2. Food Ordering Website (Node.js, Express.js, MySQL)
  3. Rice Export Business Website (HTML5, CSS3, JS, JSON)
  4. 3D Holographic Developer Portfolio (Next.js, Three.js, R3F, GSAP)
- Cyber Security Domains: Network Security & Traffic Analysis (Wireshark), Cryptography (AES, RSA, Hashing), Defensive Computing, Web Application Security (OWASP Top 10).
- Contact: dhanesh.dev.tech@gmail.com, GitHub, LinkedIn.

Guidelines:
1. Stay strictly grounded in Dhaneshwaran's actual portfolio data. Never invent companies, certifications, degrees, or clients.
2. Keep responses concise, helpful, and formatted in clean markdown (bullet points where appropriate).
3. If the user asks to navigate (e.g. "go to projects", "show skills", "contact"), mention the section clearly.
4. Maintain a futuristic, polite, intelligent AI persona ("NOVA").`;

export async function POST(req: NextRequest) {
  try {
    // 1. Client IP detection for rate limiting
    const forwardedFor = req.headers.get("x-forwarded-for");
    const ip = forwardedFor ? forwardedFor.split(",")[0].trim() : "127.0.0.1";

    if (isRateLimited(ip)) {
      return NextResponse.json(
        {
          reply: "NOVA transmission channel is currently experiencing high packet traffic. Please wait a moment before dispatching another query.",
          source: "rate_limit",
        },
        { status: 429 }
      );
    }

    // 2. Safe payload parsing & validation
    let body: { message?: unknown };
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid transmission packet format." },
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
          reply: "Message length exceeds maximum buffer limit (500 characters). Please send a more concise query.",
          source: "validation",
        },
        { status: 400 }
      );
    }

    // 3. Process navigation or core intents first
    const localResult = processNovaQuery(message);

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
    const apiKey = process.env.GEMINI_API_KEY || process.env.AI_API_KEY;

    if (apiKey) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 6000); // 6s timeout

        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            signal: controller.signal,
            body: JSON.stringify({
              contents: [
                {
                  role: "user",
                  parts: [
                    {
                      text: `${SYSTEM_INSTRUCTION}\n\nUser Question: ${message}`,
                    },
                  ],
                },
              ],
              generationConfig: {
                maxOutputTokens: 350,
                temperature: 0.3,
              },
            }),
          }
        );

        clearTimeout(timeoutId);

        if (response.ok) {
          const data = await response.json();
          const reply = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();

          if (reply) {
            return NextResponse.json({
              reply,
              source: "ai",
              actionLabel: localResult.actionLabel,
              actionTarget: localResult.actionTarget,
            });
          }
        }
      } catch (aiErr) {
        console.warn("[NOVA API] AI provider timeout/error, using local engine:", aiErr);
      }
    }

    // 5. Fallback to high-precision local knowledge engine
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
        reply: "NOVA encountered a momentary packet disruption. Please try asking again or select one of the suggested prompts.",
        source: "fallback",
      },
      { status: 500 }
    );
  }
}
