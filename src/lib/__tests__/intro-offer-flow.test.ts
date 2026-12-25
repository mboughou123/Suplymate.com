import { beforeEach, describe, expect, it, vi } from "vitest";

// Runs the real checkout and webhook routes against an in-memory Stripe.
type Row = Record<string, unknown>;
const h = vi.hoisted(() => ({
  db: {} as Record<string, unknown>,
  s: { customers: [], subs: [], invoices: [], sessions: [], portal: [], coupon: null, early: null } as Record<string, unknown>,
}));
const db = h.db as { id: string; email: string; plan: string; stripeCustomerId: string | null; stripeSubscriptionId: string | null; firstPaidAt: Date | null; planStatus: string };
const s = h.s as { customers: Row[]; subs: Row[]; invoices: Row[]; sessions: Row[]; portal: Row[]; coupon: Row | null; early: Row };

vi.mock("@/auth", () => ({ auth: async () => ({ user: { id: "u1", email: "buyer@example.com" } }) }));
vi.mock("@/lib/audit", () => ({ recordAudit: async () => undefined }));
vi.mock("next-intl/server", () => ({
  getTranslations: async () => (key: string, v: Row) => `${key}:${v.intro ?? ""}:${v.price}`,
}));
vi.mock("@/lib/prisma", () => ({
  prisma: {
    user: {
      findUnique: async () => ({ ...h.db }),
      findFirst: async ({ where }: { where: Row }) =>
        where.stripeCustomerId === h.db.stripeCustomerId ? { ...h.db } : null,
      update: async ({ data }: { data: Row }) => Object.assign(h.db, data),
      updateMany: async ({ data }: { data: Row }) => (h.db.firstPaidAt ? null : Object.assign(h.db, data)),
    },
  },
}));
vi.mock("@/lib/stripe", () => {
  const S = h.s as Record<string, Row[]> & { coupon: Row | null; early: Row };
  const by = (rows: Row[], c: unknown) => rows.filter((r) => r.customer === c);
  return {
    siteUrl: () => "https://suplymate.com",
    getStripe: () => ({
      customers: {
        list: async ({ email }: Row) => ({ data: S.customers.filter((c) => c.email === email) }),
        create: async (c: Row) => { const row = { id: `cus_${S.customers.length + 1}`, ...c }; S.customers.push(row); return row; },
      },
      subscriptions: {
        list: async ({ customer }: Row) => ({ data: by(S.subs, customer) }),
        retrieve: async (id: string) => S.subs.find((x) => x.id === id),
      },
      invoices: {
        list: ({ customer }: Row) => (async function* () { yield* by(S.invoices, customer).filter((i) => i.status === "paid"); })(),
      },
      prices: {
        retrieve: async (id: string) => ({ id, unit_amount: ({ price_2495: 2495, price_26946: 26946, price_4995: 4995, price_pro: 3495, price_ent: 9495, price_7495: 7495 } as Row)[id] }),
      },
      coupons: {
        retrieve: async (id: string) => {
          const c = [S.coupon, S.early].find((x) => x?.id === id);
          if (!c) throw new Error("No such coupon");
          return c;
        },
      },
      promotionCodes: { list: async () => ({ data: [{ id: "promo_early", promotion: { coupon: S.early } }] }) },
      checkout: {
        sessions: {
          create: async (p: Row) => { const row = { id: `cs_${S.sessions.length + 1}`, status: "open", url: "https://checkout", ...p }; S.sessions.push(row); return row; },
          list: async ({ customer }: Row) => ({ data: by(S.sessions, customer).filter((x) => x.status === "open") }),
          expire: async (id: string) => { S.sessions.find((x) => x.id === id)!.status = "expired"; },
        },
      },
      billingPortal: { sessions: { create: async (p: Row) => { S.portal.push(p); return { url: "https://portal" }; } } },
      webhooks: { constructEvent: (raw: string) => JSON.parse(raw) },
    }),
  };
});

import { POST as checkoutRoute } from "@/app/api/billing/checkout/route";
import { POST as webhookRoute } from "@/app/api/billing/webhook/route";

const INTRO_COUPON = "suplymate-basic-9-then-2495";

async function checkout(body: Row) {
  const res = await checkoutRoute(new Request("https://x/api", { method: "POST", body: JSON.stringify(body) }));
  return { status: res.status, body: await res.json(), session: s.sessions.at(-1) as Row | undefined };
}
async function event(type: string, object: Row) {
  const res = await webhookRoute(
    new Request("https://x/api", { method: "POST", headers: { "stripe-signature": "t" }, body: JSON.stringify({ type, data: { object } }) }),
  );
  expect(res.status).toBe(200);
}
function subscribe(over: Row = {}, price = "price_2495", metadata: Row = { plan: "basic" }) {
  const sub = {
    id: `sub_${s.subs.length + 1}`,
    customer: "cus_1",
    status: "active",
    metadata,
    items: { data: [{ id: "si_1", current_period_end: 1_900_000_000, price: { id: price } }] },
    latest_invoice: { billing_reason: "subscription_create", amount_due: 900, status: "paid" },
    ...over,
  };
  s.subs.push(sub);
  db.stripeCustomerId = "cus_1";
  return sub;
}
const invoiceFor = (sub: Row, amount: number, status = "paid") => ({
  id: "in_1", customer: sub.customer, status, amount_paid: status === "paid" ? amount : 0, amount_due: amount, created: 1_800_000_000,
  parent: { subscription_details: { subscription: sub.id } },
});

beforeEach(() => {
  Object.assign(db, { id: "u1", email: "buyer@example.com", plan: "free", planStatus: "active", stripeCustomerId: null, stripeSubscriptionId: null, firstPaidAt: null });
  Object.assign(s, {
    customers: [], subs: [], invoices: [], sessions: [], portal: [],
    coupon: { id: INTRO_COUPON, valid: true, amount_off: 1595, currency: "usd", duration: "once", applies_to: { products: ["prod_basic"] } },
    early: { id: "suplymate-early-bird", valid: true, percent_off: 20 },
  });
  Object.assign(process.env, {
    STRIPE_SECRET_KEY: "x", STRIPE_WEBHOOK_SECRET: "x",
    STRIPE_PRICE_BASIC: "price_2495", STRIPE_PRICE_BASIC_ANNUAL: "price_26946", STRIPE_PRICE_BASIC_LEGACY: "price_4995",
    STRIPE_PRICE_PREMIUM: "price_pro", STRIPE_PRICE_PREMIUM_LEGACY: "price_7495", STRIPE_PRICE_PREMIUM_ANNUAL: "price_pro_y", STRIPE_PRICE_ENTERPRISE: "price_ent",
  });
});

describe("checkout", () => {
  it("gives a new customer $15.95 off the $24.95 price, no trial, with the terms before payment", async () => {
    const { session } = await checkout({ plan: "basic", interval: "month", intro: true });
    expect(session!.line_items).toEqual([{ price: "price_2495", quantity: 1 }]);
    expect(session!.discounts).toEqual([{ coupon: INTRO_COUPON }]);
    expect(session!.subscription_data).not.toHaveProperty("trial_period_days");
    expect(session!.custom_text).toEqual({ submit: { message: "introTerms:$9:$24.95" } });
  });

  it("refuses a returning customer who was shown $9, then charges $24.95 with no way to add a code", async () => {
    db.firstPaidAt = new Date();
    const refused = await checkout({ plan: "basic", interval: "month", intro: true });
    expect(refused.status).toBe(409);
    expect(refused.body.code).toBe("intro_unavailable");
    expect(s.sessions).toHaveLength(0);
    const { session } = await checkout({ plan: "basic", interval: "month", intro: false });
    expect(session).not.toHaveProperty("discounts");
    expect(session).not.toHaveProperty("allow_promotion_codes");
    expect(session!.custom_text).toEqual({ submit: { message: "regularTerms::$24.95" } });
  });

  it("finds an earlier paid subscription in Stripe, even from a deleted account with the same email", async () => {
    s.customers.push({ id: "cus_old", email: "buyer@example.com" });
    s.invoices.push({ ...invoiceFor({ id: "sub_old", customer: "cus_old" }, 4995) });
    expect((await checkout({ plan: "basic", interval: "month", intro: true })).status).toBe(409);
  });

  it("still allows someone whose only invoice was a $0 trial or a failed payment", async () => {
    db.stripeCustomerId = "cus_1";
    s.invoices.push(invoiceFor({ id: "sub_t", customer: "cus_1" }, 0), invoiceFor({ id: "sub_f", customer: "cus_1" }, 900, "open"));
    expect((await checkout({ plan: "basic", interval: "month", intro: true })).session!.discounts).toBeDefined();
  });

  it("keeps the offer off Basic annual and Pro", async () => {
    const annual = (await checkout({ plan: "basic", interval: "year" })).session!;
    expect(annual).not.toHaveProperty("discounts");
    expect((annual.subscription_data as Row).trial_period_days).toBe(3);
    const { session } = await checkout({ plan: "premium", interval: "month", intro: true });
    expect(session!.discounts).toEqual([{ coupon: "suplymate-early-bird" }]);
  });

  it("never sells Enterprise at checkout, even with a Stripe price configured", async () => {
    expect((await checkout({ plan: "enterprise", interval: "month" })).status).toBe(400);
    expect(s.sessions).toHaveLength(0);
  });

  it("rejects an early-bird code on Basic", async () => {
    expect((await checkout({ plan: "basic", interval: "month", coupon: "EARLYBIRD" })).status).toBe(400);
  });

  it("stops rather than charge a different price when the coupon is wrong", async () => {
    s.coupon!.duration = "forever";
    expect((await checkout({ plan: "basic", interval: "month", intro: true })).status).toBe(502);
    expect(s.sessions).toHaveLength(0);
  });

  it("refuses to sell Basic while the site still points at the old $49.95 price", async () => {
    process.env.STRIPE_PRICE_BASIC = "price_4995";
    expect((await checkout({ plan: "basic", interval: "month" })).status).toBe(502);
    expect(s.sessions).toHaveLength(0);
  });

  it("refuses to sell Pro while the site still points at the old $74.95 price", async () => {
    process.env.STRIPE_PRICE_PREMIUM = "price_7495";
    expect((await checkout({ plan: "premium", interval: "month" })).status).toBe(502);
  });

  it("leaves only the newest checkout page payable", async () => {
    await checkout({ plan: "basic", interval: "month", intro: true });
    await checkout({ plan: "basic", interval: "month", intro: true });
    expect(s.sessions.map((x) => x.status)).toEqual(["expired", "open"]);
  });

  it("changes a running subscription instead of starting a second one, without the discount", async () => {
    const sub = subscribe();
    const { body } = await checkout({ plan: "premium", interval: "month" });
    expect(body.url).toBe("https://portal");
    expect(s.sessions).toHaveLength(0);
    expect((s.portal[0].flow_data as Row).subscription_update_confirm).toEqual({
      subscription: sub.id,
      items: [{ id: "si_1", price: "price_pro", quantity: 1 }],
    });
  });
});

describe("webhook", () => {
  it("unlocks Basic and uses up the offer on the first real payment", async () => {
    const sub = subscribe();
    await event("invoice.paid", invoiceFor(sub, 900));
    expect(db.plan).toBe("basic");
    expect(db.firstPaidAt).toBeInstanceOf(Date);
  });

  it("does not unlock Basic, or use up the offer, when the first payment fails", async () => {
    const unpaid = { billing_reason: "subscription_create", amount_due: 900, status: "open" };
    for (const status of ["incomplete", "active", "past_due"]) {
      const sub = subscribe({ status, latest_invoice: unpaid });
      await event("invoice.payment_failed", invoiceFor(sub, 900, "open"));
      expect(db.plan).toBe("free");
      expect(db.firstPaidAt).toBeNull();
    }
  });

  it("keeps access after cancelling until the period ends", async () => {
    const sub = subscribe({ cancel_at_period_end: true });
    await event("customer.subscription.updated", sub);
    expect(db.plan).toBe("basic");
    sub.status = "canceled";
    await event("customer.subscription.deleted", sub);
    expect(db.plan).toBe("free");
  });

  it("keeps an existing $49.95 subscriber on Basic, with or without metadata", async () => {
    await event("customer.subscription.updated", subscribe({}, "price_4995", {}));
    expect(db.plan).toBe("basic");
  });

  it("keeps an existing $74.95 Pro subscriber on Pro", async () => {
    await event("customer.subscription.updated", subscribe({}, "price_7495", {}));
    expect(db.plan).toBe("premium");
  });

  it("moves to Pro after an upgrade although the subscription still says basic", async () => {
    await event("customer.subscription.updated", subscribe({}, "price_pro", { plan: "basic" }));
    expect(db.plan).toBe("premium");
  });

  it("ignores an abandoned attempt that expires after a successful one", async () => {
    const failed = subscribe({ status: "incomplete" });
    await event("invoice.paid", invoiceFor(subscribe(), 900));
    failed.status = "incomplete_expired";
    await event("customer.subscription.updated", failed);
    expect(db.plan).toBe("basic");
  });
});
