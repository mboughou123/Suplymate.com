/**
 * Google and phone (SMS code) sign-in.
 *
 * Both switch on only when their keys are set, so the buttons never show
 * while the provider can't work:
 *   Google: AUTH_GOOGLE_ID, AUTH_GOOGLE_SECRET
 *   Phone:  TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_VERIFY_SERVICE_SID
 *
 * Accounts are matched by Google-verified email, or by a phone number that
 * was itself verified by SMS. A phone number typed into a profile is never
 * enough to sign in to that account.
 */
import { randomBytes } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";
import { normalizePhone } from "@/lib/sms";

export { normalizePhone };

export function isGoogleAuthConfigured(): boolean {
  return Boolean(process.env.AUTH_GOOGLE_ID?.trim() && process.env.AUTH_GOOGLE_SECRET?.trim());
}

export function isPhoneAuthConfigured(): boolean {
  return Boolean(
    process.env.TWILIO_ACCOUNT_SID?.trim() &&
      process.env.TWILIO_AUTH_TOKEN?.trim() &&
      process.env.TWILIO_VERIFY_SERVICE_SID?.trim(),
  );
}

/** Phone-only accounts get an address on this reserved domain until they add a real one. */
export const PHONE_EMAIL_DOMAIN = "phone.suplymate.invalid";

export function phonePlaceholderEmail(phone: string): string {
  return `phone-${phone.replace(/\D/g, "")}@${PHONE_EMAIL_DOMAIN}`;
}

/** True for the stand-in address of a phone-only account: never send mail to it. */
export function isPlaceholderEmail(email: string | null | undefined): boolean {
  return !!email && email.toLowerCase().endsWith(`@${PHONE_EMAIL_DOMAIN}`);
}

type AuthUser = { id: string; email: string; name: string; role: string };
const AUTH_SELECT = { id: true, email: true, name: true, role: true } as const;

/** A password nobody knows, so these accounts can't be opened with email + password. */
async function unusablePasswordHash(): Promise<string> {
  return hashPassword(randomBytes(32).toString("base64url"));
}

/** Finds the account for a Google-verified email, or creates one. */
export async function findOrCreateGoogleUser(input: { email: string; name?: string | null; image?: string | null }): Promise<AuthUser> {
  const email = input.email.trim().toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email }, select: AUTH_SELECT });
  if (existing) return existing;
  const name = input.name?.trim() || email.split("@")[0];
  const [firstName, ...rest] = name.split(/\s+/);
  return prisma.user.create({
    data: {
      email,
      name,
      firstName,
      lastName: rest.join(" ") || null,
      image: input.image ?? null,
      passwordHash: await unusablePasswordHash(),
    },
    select: AUTH_SELECT,
  });
}

/** Finds the account whose phone was verified by SMS, or creates one. */
export async function findOrCreatePhoneUser(phone: string): Promise<AuthUser> {
  const existing = await prisma.user.findFirst({
    where: { phone, phoneVerifiedAt: { not: null } },
    orderBy: { createdAt: "asc" },
    select: AUTH_SELECT,
  });
  if (existing) return existing;
  return prisma.user.create({
    data: {
      email: phonePlaceholderEmail(phone),
      name: "New member",
      phone,
      phoneVerifiedAt: new Date(),
      passwordHash: await unusablePasswordHash(),
    },
    select: AUTH_SELECT,
  });
}

// ----- Twilio Verify (REST, no SDK) -----

function verifyUrl(path: "Verifications" | "VerificationCheck"): string {
  const service = process.env.TWILIO_VERIFY_SERVICE_SID?.trim() ?? "";
  return `https://verify.twilio.com/v2/Services/${encodeURIComponent(service)}/${path}`;
}

async function twilioVerify(path: "Verifications" | "VerificationCheck", params: Record<string, string>): Promise<{ status?: string } | null> {
  const sid = process.env.TWILIO_ACCOUNT_SID?.trim();
  const token = process.env.TWILIO_AUTH_TOKEN?.trim();
  if (!sid || !token || !isPhoneAuthConfigured()) return null;
  try {
    const res = await fetch(verifyUrl(path), {
      method: "POST",
      headers: {
        Authorization: `Basic ${Buffer.from(`${sid}:${token}`).toString("base64")}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams(params).toString(),
    });
    if (!res.ok) {
      // 404 on VerificationCheck means the code expired or was already used.
      if (res.status !== 404) console.error(`[phone-auth] Twilio ${path} responded ${res.status}: ${(await res.text().catch(() => "")).slice(0, 300)}`);
      return null;
    }
    return (await res.json().catch(() => ({}))) as { status?: string };
  } catch (err) {
    console.error(`[phone-auth] Failed to reach Twilio (${path}):`, err);
    return null;
  }
}

/** Texts a one-time code to the number. True when Twilio accepted it. */
export async function sendPhoneCode(phone: string, locale?: string): Promise<boolean> {
  const params: Record<string, string> = { To: phone, Channel: "sms" };
  if (locale) params.Locale = locale;
  const res = await twilioVerify("Verifications", params);
  return res?.status === "pending";
}

/** True when the code is the one Twilio sent to this number. */
export async function checkPhoneCode(phone: string, code: string): Promise<boolean> {
  if (!/^\d{4,10}$/.test(code)) return false;
  const res = await twilioVerify("VerificationCheck", { To: phone, Code: code });
  return res?.status === "approved";
}
