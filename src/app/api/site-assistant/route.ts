import { NextResponse } from "next/server";
import { rateLimit } from "@/lib/rate-limit";
import { chatCompletion, isOpenAiConfigured, logOpenAiError, type ChatMessage } from "@/lib/openai";
import {
  SITE_ASSISTANT_FALLBACK,
  SITE_ASSISTANT_MAX_HISTORY,
  SITE_ASSISTANT_MAX_MESSAGE,
  faqAnswer,
  siteAssistantSystemPrompt,
} from "@/lib/site-assistant";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

/** Public "Ask Suplymate" help bot: answers questions about Suplymate itself. */
export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const limit = rateLimit(`site-assistant:${ip}`, 12, 60_000);
  if (!limit.ok) {
    return NextResponse.json(
      { error: `Too many questions at once. Please wait ${limit.resetInSeconds}s.` },
      { status: 429 },
    );
  }

  let body: { message?: unknown; history?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const message = typeof body.message === "string" ? body.message.trim() : "";
  if (!message) return NextResponse.json({ error: "Message is required." }, { status: 400 });
  if (message.length > SITE_ASSISTANT_MAX_MESSAGE) {
    return NextResponse.json({ error: `Please keep questions under ${SITE_ASSISTANT_MAX_MESSAGE} characters.` }, { status: 400 });
  }

  const history: ChatMessage[] = Array.isArray(body.history)
    ? body.history
        .filter(
          (m): m is { role: "user" | "assistant"; content: string } =>
            !!m && typeof m === "object" && (m.role === "user" || m.role === "assistant") && typeof m.content === "string",
        )
        .slice(-SITE_ASSISTANT_MAX_HISTORY)
        .map((m) => ({ role: m.role, content: m.content.slice(0, SITE_ASSISTANT_MAX_MESSAGE) }))
    : [];

  const faq = faqAnswer(message);
  const faqReply = faq ? (faq.link ? `${faq.a} More at ${faq.link}.` : faq.a) : SITE_ASSISTANT_FALLBACK;

  if (!isOpenAiConfigured()) {
    return NextResponse.json({ reply: faqReply, source: "faq" });
  }

  try {
    const reply = await chatCompletion({
      messages: [{ role: "system", content: siteAssistantSystemPrompt() }, ...history, { role: "user", content: message }],
      temperature: 0.2,
      max_tokens: 220,
    });
    return NextResponse.json({ reply, source: "ai" });
  } catch (err) {
    logOpenAiError("site-assistant", err);
    return NextResponse.json({ reply: faqReply, source: "faq" });
  }
}
