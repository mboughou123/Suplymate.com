import { auth } from "@/auth";
import { NextResponse } from "next/server";
import type { Session } from "next-auth";

/**
 * Admin access is controlled by the ADMIN_EMAILS env var (comma-separated).
 * If it is empty or missing, nobody is an admin.
 */
export function adminEmails(): string[] {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export function isAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  return adminEmails().includes(email.trim().toLowerCase());
}

export type AdminCheck = {
  ok: boolean;
  authenticated: boolean;
  session: Session | null;
  email: string | null;
};

export async function checkAdmin(): Promise<AdminCheck> {
  const session = await auth();
  const email = session?.user?.email ?? null;
  const authenticated = !!session?.user;
  return { ok: authenticated && isAdminEmail(email), authenticated, session, email };
}

/**
 * Like checkAdmin, but also says whether ADMIN_EMAILS is configured, so pages
 * holding personal data (job applications, CVs) can explain how to set it.
 */
export async function checkStrictAdmin(): Promise<AdminCheck & { allowlistConfigured: boolean }> {
  const check = await checkAdmin();
  const allowlistConfigured = adminEmails().length > 0;
  return { ...check, allowlistConfigured };
}

/**
 * Route-handler guard. Returns a NextResponse to short-circuit (401/403) when
 * the caller is not an admin, or null when access is granted.
 *
 *   const denied = await adminGuard();
 *   if (denied) return denied;
 */
export async function adminGuard(): Promise<NextResponse | null> {
  const { ok, authenticated } = await checkAdmin();
  if (!authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!ok) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  return null;
}
