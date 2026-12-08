import { NextResponse } from "next/server";
import { rateLimit } from "@/lib/rate-limit";
import { isPhoneAuthConfigured, normalizePhone, sendPhoneCode } from "@/lib/social-auth";

export const dynamic = "force-dynamic";

/** Texts a sign-in code. The code is checked by the "phone" sign-in provider. */
export async function POST(request: Request) {
  if (!isPhoneAuthConfigured()) {
    return NextResponse.json({ error: "Phone sign-in is not available yet." }, { status: 503 });
  }

  let body: { phone?: unknown; locale?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const phone = normalizePhone(typeof body.phone === "string" ? body.phone : "");
  if (!phone) {
    return NextResponse.json({ error: "invalid_phone" }, { status: 400 });
  }

  // Each text costs money and can be abused to spam a number: cap both sides.
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const byIp = rateLimit(`phone-start-ip:${ip}`, 5, 10 * 60_000);
  const byPhone = rateLimit(`phone-start:${phone}`, 3, 10 * 60_000);
  if (!byIp.ok || !byPhone.ok) {
    return NextResponse.json(
      { error: "too_many", retryInSeconds: Math.max(byIp.resetInSeconds, byPhone.resetInSeconds) },
      { status: 429 },
    );
  }

  const locale = typeof body.locale === "string" && /^[a-z]{2}$/.test(body.locale) ? body.locale : undefined;
  const sent = await sendPhoneCode(phone, locale);
  if (!sent) return NextResponse.json({ error: "send_failed" }, { status: 502 });
  return NextResponse.json({ ok: true, phone });
}
