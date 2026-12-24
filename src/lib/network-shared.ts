/** Network rules shared by the server and the browser (no database imports). */
import { INDUSTRIES } from "@/data/industries";

export const NETWORK_POST_KINDS = ["offer", "request", "discussion", "update"] as const;
export type NetworkPostKind = (typeof NETWORK_POST_KINDS)[number];

export const NETWORK_FILTERS = ["all", "offers", "requests", "discussions", "updates", "industries"] as const;
export type NetworkFilter = (typeof NETWORK_FILTERS)[number];

export const NETWORK_LIMITS = {
  title: 140,
  body: 4000,
  reply: 2000,
  detail: 80,
  pageSize: 20,
  maxPageSize: 100,
} as const;

/** Ids of invented accounts and their posts start with this. Real ids are cuids and never contain "-". */
export const EXAMPLE_ID_PREFIX = "example-";

export function isExampleAccount(userId: string): boolean {
  return userId.startsWith(EXAMPLE_ID_PREFIX);
}

const INDUSTRY_IDS = new Set<string>(INDUSTRIES.map((i) => i.id));

export function isIndustryId(value: unknown): value is string {
  return typeof value === "string" && INDUSTRY_IDS.has(value);
}

export function parseNetworkFilter(value: unknown): NetworkFilter {
  return NETWORK_FILTERS.includes(value as NetworkFilter) ? (value as NetworkFilter) : "all";
}

export type NetworkPostInput = {
  kind: NetworkPostKind;
  industry: string | null;
  title: string;
  body: string;
  price: string | null;
  quantity: string | null;
  location: string | null;
};

function optionalText(value: unknown, max: number): string | null | "too_long" {
  if (value == null) return null;
  const text = String(value).trim();
  if (!text) return null;
  return text.length > max ? "too_long" : text;
}

/** Validates a new post from the browser. Returns the clean input or an error code. */
export function validateNetworkPost(
  raw: Record<string, unknown>,
): { ok: true; value: NetworkPostInput } | { ok: false; error: string } {
  const kind = String(raw.kind ?? "");
  if (!NETWORK_POST_KINDS.includes(kind as NetworkPostKind)) return { ok: false, error: "invalid_kind" };

  const title = String(raw.title ?? "").trim();
  if (title.length < 3) return { ok: false, error: "title_required" };
  if (title.length > NETWORK_LIMITS.title) return { ok: false, error: "title_too_long" };

  const body = String(raw.body ?? "").trim();
  if (!body) return { ok: false, error: "body_required" };
  if (body.length > NETWORK_LIMITS.body) return { ok: false, error: "body_too_long" };

  const industryRaw = raw.industry == null || raw.industry === "" ? null : raw.industry;
  if (industryRaw !== null && !isIndustryId(industryRaw)) return { ok: false, error: "invalid_industry" };

  const price = optionalText(raw.price, NETWORK_LIMITS.detail);
  const quantity = optionalText(raw.quantity, NETWORK_LIMITS.detail);
  const location = optionalText(raw.location, NETWORK_LIMITS.detail);
  if (price === "too_long" || quantity === "too_long" || location === "too_long") {
    return { ok: false, error: "detail_too_long" };
  }

  return {
    ok: true,
    value: { kind: kind as NetworkPostKind, industry: industryRaw, title, body, price, quantity, location },
  };
}

export function validateNetworkReply(raw: unknown): { ok: true; value: string } | { ok: false; error: string } {
  const body = String(raw ?? "").trim();
  if (!body) return { ok: false, error: "body_required" };
  if (body.length > NETWORK_LIMITS.reply) return { ok: false, error: "body_too_long" };
  return { ok: true, value: body };
}
