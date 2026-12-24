import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { rateLimit } from "@/lib/rate-limit";
import { aiQuotaExceededMessage, aiQuotaFor, quotaFrom, type AiQuota } from "@/lib/ai/ai-quota";
import { getViewer } from "@/lib/viewer-entitlements";
import { runAssistant, engineStatus, MAX_MESSAGE_LENGTH, MAX_HISTORY_MESSAGES } from "@/lib/ai/aiService";
import { ATTACHMENT_MAX_BYTES, AttachmentError, readAttachment, type Attachment } from "@/lib/ai/attachment";
import { loadMateCopy, sayKnown } from "@/lib/ai/mate-copy";
import { ensureConversation, loadLatestConversation, persistTurn } from "@/lib/ai/conversation-store";
import { pricingStatus } from "@/lib/pricing/pricingService";

export const dynamic = "force-dynamic";
// Vercel function timeout. The OpenAI call itself aborts after 40s (see
// src/lib/openai.ts) so a slow model never turns into an opaque 504.
export const maxDuration = 60;

type HistoryItem = { role: "user" | "assistant"; content: string };

function sanitizeHistory(input: unknown): HistoryItem[] {
  if (!Array.isArray(input)) return [];
  return input
    .filter(
      (m): m is HistoryItem =>
        !!m &&
        typeof m === "object" &&
        (m.role === "user" || m.role === "assistant") &&
        typeof m.content === "string" &&
        m.content.trim().length > 0,
    )
    .slice(-MAX_HISTORY_MESSAGES)
    .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_MESSAGE_LENGTH) }));
}

// GET: workspace bootstrap — engine status + the user's latest conversation.
export async function GET() {
  const session = await auth();
  const base = {
    ...engineStatus(),
    pricing: pricingStatus(),
    authenticated: Boolean(session?.user?.id),
  };
  if (!session?.user?.id) return NextResponse.json({ ...base, conversationId: null, messages: [] });
  const convo = await loadLatestConversation(session.user.id);
  return NextResponse.json({ ...base, ...convo });
}

/** Free questions a signed-out visitor may ask per IP per day. */
const GUEST_QUESTION_LIMIT = 3;
const GUEST_WINDOW_MS = 24 * 60 * 60_000;

function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  const first = forwarded?.split(",")[0]?.trim();
  return first || request.headers.get("x-real-ip")?.trim() || "unknown";
}

// POST: one assistant turn. Returns structured JSON (narrative + grounded blocks).
// Signed-out visitors get a small daily allowance so the public /ai-assistant
// page actually answers; their turns are not persisted.
export async function POST(request: Request) {
  const session = await auth();
  const userId = session?.user?.id ?? null;

  const locale = new URL(request.url).searchParams.get("locale") ?? undefined;
  const copy = await loadMateCopy(locale);
  const say = (text: string) => sayKnown(text, copy);

  // Read the request first: a file Mate cannot open must not use up a question.
  let body: { message?: unknown; history?: unknown; conversationId?: unknown; parseAs?: unknown };
  let attachment: Attachment | null = null;
  try {
    if (request.headers.get("content-type")?.startsWith("multipart/form-data")) {
      const limit = rateLimit(`ai-file:${userId ?? clientIp(request)}`, 10, 60_000);
      if (!limit.ok) {
        return NextResponse.json(
          { error: say(`You're sending files too quickly. Please wait ${limit.resetInSeconds}s and try again.`) },
          { status: 429 },
        );
      }
      if (Number(request.headers.get("content-length") ?? 0) > ATTACHMENT_MAX_BYTES + 200_000) {
        throw new AttachmentError("This file is too large. The limit is 4 MB.");
      }
      const form = await request.formData();
      const file = form.get("file");
      body = JSON.parse(String(form.get("payload") ?? "{}"));
      if (file && typeof file !== "string") attachment = await readAttachment(file);
    } else {
      body = await request.json();
    }
  } catch (err) {
    const error = err instanceof AttachmentError ? err.message : "Invalid request.";
    return NextResponse.json({ error: say(error), ...(err instanceof AttachmentError ? { code: "attachment" } : {}) }, { status: 400 });
  }

  const message = typeof body.message === "string" ? body.message.trim() : "";
  if (!message && !attachment) return NextResponse.json({ error: say("Message is required.") }, { status: 400 });
  if (message.length > MAX_MESSAGE_LENGTH) {
    return NextResponse.json(
      { error: say(`Message is too long (max ${MAX_MESSAGE_LENGTH} characters).`) },
      { status: 400 },
    );
  }

  const parseAs = typeof body.parseAs === "string" ? body.parseAs.slice(0, 300) : undefined;

  let guestRemaining: number | null = null;
  let aiQuota: AiQuota | null = null;

  if (userId) {
    const limit = rateLimit(`ai:${userId}`, 20, 60_000);
    if (!limit.ok) {
      return NextResponse.json(
        { error: say(`You're sending messages too quickly. Please wait ${limit.resetInSeconds}s and try again.`) },
        { status: 429 },
      );
    }
    const viewer = await getViewer();
    aiQuota = await aiQuotaFor(userId, viewer.entitlements);
    if (aiQuota.limit !== null && aiQuota.remaining === 0) {
      return NextResponse.json(
        { error: aiQuotaExceededMessage(aiQuota.limit), code: "ai_quota", aiQuota },
        { status: 403 },
      );
    }
  } else {
    const guest = rateLimit(`ai-guest:${clientIp(request)}`, GUEST_QUESTION_LIMIT, GUEST_WINDOW_MS);
    if (!guest.ok) {
      return NextResponse.json(
        {
          error: `You've used your ${GUEST_QUESTION_LIMIT} free questions — sign in to keep asking Mate.`,
          code: "guest_limit",
          guest: true,
          guestRemaining: 0,
        },
        { status: 401 },
      );
    }
    guestRemaining = guest.remaining;
  }

  const history = sanitizeHistory(body.history);
  const conversationId = typeof body.conversationId === "string" ? body.conversationId : undefined;
  // Only the file's name is kept; its content is never stored.
  const said = attachment ? [message, `📎 ${attachment.name}`].filter(Boolean).join("\n") : message;
  const threadId = userId ? await ensureConversation(userId, conversationId, said) : null;

  try {
    const result = await runAssistant({ message, history, attachment, locale: copy.locale, parseAs });
    if (userId) {
      await persistTurn(threadId, said, result.reply);
      const used = aiQuota ? aiQuota.used + 1 : 0;
      return NextResponse.json({
        ...result,
        conversationId: threadId,
        guest: false,
        aiQuota: aiQuota ? quotaFrom(aiQuota.limit, used) : null,
      });
    }
    return NextResponse.json({ ...result, conversationId: null, guest: true, guestRemaining });
  } catch (err) {
    if (err instanceof AttachmentError) return NextResponse.json({ error: say(err.message), code: "attachment" }, { status: 400 });
    console.error("[api/ai] assistant turn failed:", err instanceof Error ? err.message : err);
    return NextResponse.json(
      { error: say("The assistant is temporarily unavailable. Please try again in a moment.") },
      { status: 503 },
    );
  }
}
