import { describe, expect, it } from "vitest";
import { NETWORK_LIMITS, parseNetworkFilter, validateNetworkPost, validateNetworkReply } from "@/lib/network-shared";

const base = { kind: "offer", title: "200 t of S355 plate", body: "Mill certs included." };

describe("validateNetworkPost", () => {
  it("accepts a valid post and trims fields", () => {
    const r = validateNetworkPost({ ...base, title: "  200 t of S355 plate  ", industry: "metals", price: " $820/t ", quantity: "" });
    expect(r).toEqual({
      ok: true,
      value: { kind: "offer", industry: "metals", title: "200 t of S355 plate", body: "Mill certs included.", price: "$820/t", quantity: null, location: null },
    });
  });

  it("rejects unknown kinds and industries", () => {
    expect(validateNetworkPost({ ...base, kind: "spam" })).toEqual({ ok: false, error: "invalid_kind" });
    expect(validateNetworkPost({ ...base, industry: "nope" })).toEqual({ ok: false, error: "invalid_industry" });
  });

  it("requires a title and details within limits", () => {
    expect(validateNetworkPost({ ...base, title: "ab" })).toEqual({ ok: false, error: "title_required" });
    expect(validateNetworkPost({ ...base, title: "x".repeat(NETWORK_LIMITS.title + 1) })).toEqual({ ok: false, error: "title_too_long" });
    expect(validateNetworkPost({ ...base, body: "   " })).toEqual({ ok: false, error: "body_required" });
    expect(validateNetworkPost({ ...base, location: "x".repeat(NETWORK_LIMITS.detail + 1) })).toEqual({ ok: false, error: "detail_too_long" });
  });
});

describe("validateNetworkReply", () => {
  it("trims and bounds replies", () => {
    expect(validateNetworkReply("  thanks  ")).toEqual({ ok: true, value: "thanks" });
    expect(validateNetworkReply("")).toEqual({ ok: false, error: "body_required" });
    expect(validateNetworkReply("x".repeat(NETWORK_LIMITS.reply + 1))).toEqual({ ok: false, error: "body_too_long" });
  });
});

describe("parseNetworkFilter", () => {
  it("falls back to all", () => {
    expect(parseNetworkFilter("offers")).toBe("offers");
    expect(parseNetworkFilter("bogus")).toBe("all");
    expect(parseNetworkFilter(undefined)).toBe("all");
  });
});
