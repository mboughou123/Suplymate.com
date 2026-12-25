import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ session: null as { user: { email: string } } | null }));
vi.mock("@/auth", () => ({ auth: async () => state.session }));
vi.mock("@/lib/prisma", () => ({
  prisma: { supplier: { findUnique: async () => ({ claimedByUserId: "owner" }) } },
}));

import { adminGuard, checkAdmin, checkStrictAdmin, isAdminEmail } from "@/lib/admin";
import { canManageSupplier } from "@/lib/supplier-access";

describe("admin access", () => {
  beforeEach(() => {
    state.session = { user: { email: "someone@example.com" } };
  });
  afterEach(() => vi.unstubAllEnvs());

  it.each([undefined, "", " , "])("lets nobody in when ADMIN_EMAILS is %j", async (value) => {
    vi.stubEnv("ADMIN_EMAILS", value);
    expect(isAdminEmail("someone@example.com")).toBe(false);
    expect((await checkAdmin()).ok).toBe(false);
    expect(await checkStrictAdmin()).toMatchObject({ ok: false, allowlistConfigured: false });
    expect((await adminGuard())?.status).toBe(403);
    expect(await canManageSupplier("stranger", "someone@example.com", "s1")).toBe(false);
    expect(await canManageSupplier("owner", "someone@example.com", "s1")).toBe(true);
  });

  it("lets listed emails in, whatever their case, and no one else", async () => {
    vi.stubEnv("ADMIN_EMAILS", "Owner@Example.com, second@example.com");
    expect((await adminGuard())?.status).toBe(403);
    state.session = { user: { email: "owner@example.com" } };
    expect(await adminGuard()).toBeNull();
    expect((await checkStrictAdmin()).ok).toBe(true);
    state.session = null;
    expect((await adminGuard())?.status).toBe(401);
  });
});
