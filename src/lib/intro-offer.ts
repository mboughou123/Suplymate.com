import type Stripe from "stripe";
import { prisma } from "@/lib/prisma";
import { getStripe } from "@/lib/stripe";
import { isStripeConfigured } from "@/lib/billing";
import { isPaidSubscriptionInvoice } from "@/lib/stripe-webhooks";

export type IntroOfferUser = {
  email: string;
  stripeCustomerId: string | null;
  firstPaidAt: Date | null;
};

/** Statuses of a subscription that is running, so a second one must not be started. */
const LIVE_STATUSES: ReadonlySet<Stripe.Subscription.Status> = new Set([
  "active",
  "trialing",
  "past_due",
  "unpaid",
  "paused",
]);

export async function liveSubscription(stripe: Stripe, customerId: string): Promise<Stripe.Subscription | null> {
  const subs = await stripe.subscriptions.list({ customer: customerId, status: "all", limit: 100 });
  return subs.data.find((s) => LIVE_STATUSES.has(s.status)) ?? null;
}

async function hasPaidBefore(stripe: Stripe, customerId: string): Promise<boolean> {
  for await (const invoice of stripe.invoices.list({ customer: customerId, status: "paid", limit: 100 })) {
    if (isPaidSubscriptionInvoice(invoice)) return true;
  }
  return false;
}

/**
 * Whether this account may pay the first-month price: never paid for a
 * subscription, on this account or on an earlier one with the same email (a
 * deleted account leaves its Stripe customer behind). Stripe is the record, so
 * this also covers payments made before `firstPaidAt` existed.
 */
export async function isIntroEligible(stripe: Stripe, user: IntroOfferUser): Promise<boolean> {
  if (user.firstPaidAt) return false;
  const customerIds = new Set<string>();
  if (user.stripeCustomerId) customerIds.add(user.stripeCustomerId);
  // Stripe matches emails case-sensitively.
  for (const email of new Set([user.email, user.email.toLowerCase()])) {
    const found = await stripe.customers.list({ email, limit: 100 });
    for (const customer of found.data) customerIds.add(customer.id);
  }
  for (const id of customerIds) {
    if ((await hasPaidBefore(stripe, id)) || (await liveSubscription(stripe, id))) return false;
  }
  return true;
}

/**
 * Eligibility for showing prices. Signed-out visitors see the offer and are
 * checked after signing in. If Stripe can't be reached we show the regular price.
 */
export async function introOfferForDisplay(userId: string | null | undefined): Promise<boolean> {
  if (!userId) return true;
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, stripeCustomerId: true, firstPaidAt: true },
    });
    if (!user) return true;
    if (user.firstPaidAt) return false;
    const stripe = isStripeConfigured() ? getStripe() : null;
    return stripe ? await isIntroEligible(stripe, user) : true;
  } catch (err) {
    console.error("[intro-offer] eligibility check failed:", err instanceof Error ? err.message : err);
    return false;
  }
}
