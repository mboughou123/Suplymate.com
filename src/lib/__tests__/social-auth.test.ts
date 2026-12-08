import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { findFirst, findUnique, create } = vi.hoisted(() => ({ findFirst: vi.fn(), findUnique: vi.fn(), create: vi.fn() }));
vi.mock("@/lib/prisma", () => ({ prisma: { user: { findFirst, findUnique, create } } }));
vi.mock("@/lib/password", () => ({ hashPassword: vi.fn(async () => "hashed") }));

import {
  checkPhoneCode,
  findOrCreateGoogleUser,
  findOrCreatePhoneUser,
  isPhoneAuthConfigured,
  isPlaceholderEmail,
  phonePlaceholderEmail,
  sendPhoneCode,
} from "@/lib/social-auth";

beforeEach(() => {
  vi.stubEnv("TWILIO_ACCOUNT_SID", "ACtest");
  vi.stubEnv("TWILIO_AUTH_TOKEN", "token");
  vi.stubEnv("TWILIO_VERIFY_SERVICE_SID", "VAtest");
  findFirst.mockReset();
  findUnique.mockReset();
  create.mockReset().mockImplementation(async ({ data }) => ({ id: "new", role: "buyer", ...data }));
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("phone sign-in accounts", () => {
  it("only signs in to an account whose phone was verified by SMS", async () => {
    findFirst.mockResolvedValue(null);
    await findOrCreatePhoneUser("+971501234567");
    expect(findFirst).toHaveBeenCalledWith(
      expect.objectContaining({ where: { phone: "+971501234567", phoneVerifiedAt: { not: null } } }),
    );
  });

  it("creates a phone-only account with a placeholder email that is never mailed", async () => {
    findFirst.mockResolvedValue(null);
    const user = await findOrCreatePhoneUser("+971501234567");
    expect(user.email).toBe(phonePlaceholderEmail("+971501234567"));
    expect(isPlaceholderEmail(user.email)).toBe(true);
    expect(isPlaceholderEmail("buyer@company.com")).toBe(false);
    expect(create.mock.calls[0][0].data.phoneVerifiedAt).toBeInstanceOf(Date);
  });

  it("is off until all three Twilio keys are set", () => {
    expect(isPhoneAuthConfigured()).toBe(true);
    vi.stubEnv("TWILIO_VERIFY_SERVICE_SID", "");
    expect(isPhoneAuthConfigured()).toBe(false);
  });
});

describe("Google sign-in accounts", () => {
  it("reuses the existing account for the same email", async () => {
    findUnique.mockResolvedValue({ id: "u1", email: "a@b.com", name: "A", role: "supplier" });
    expect((await findOrCreateGoogleUser({ email: "A@B.com" })).id).toBe("u1");
    expect(create).not.toHaveBeenCalled();
  });

  it("creates an account with the Google name", async () => {
    findUnique.mockResolvedValue(null);
    const user = await findOrCreateGoogleUser({ email: "sam@b.com", name: "Sam Lee" });
    expect(user).toMatchObject({ email: "sam@b.com", name: "Sam Lee", firstName: "Sam", lastName: "Lee" });
  });
});

describe("Twilio Verify", () => {
  it("sends the code by SMS and checks it", async () => {
    const fetchMock = vi.fn(async (url: string) => ({
      ok: true,
      json: async () => ({ status: url.endsWith("VerificationCheck") ? "approved" : "pending" }),
    }));
    vi.stubGlobal("fetch", fetchMock);
    expect(await sendPhoneCode("+971501234567")).toBe(true);
    expect(await checkPhoneCode("+971501234567", "123456")).toBe(true);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://verify.twilio.com/v2/Services/VAtest/Verifications");
    expect(String(init.body)).toContain("Channel=sms");
  });

  it("rejects malformed codes without calling Twilio", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    expect(await checkPhoneCode("+971501234567", "12ab")).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
