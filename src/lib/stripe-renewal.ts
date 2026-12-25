import type Stripe from "stripe";
import { subscriptionPeriodEnd } from "@/lib/stripe-webhooks";

export type Renewal =
  | { kind: "renews"; date: string; amountCents: number | null; currency: string; }
  | { kind: "ends"; date: string };

function isoDate(seconds: number): string {
  return new Date(seconds * 1000).toISOString().slice(0, 10);
}

/** What happens next on a subscription: the date and exact price, or when access ends. */
export async function subscriptionRenewal(stripe: Stripe, subscriptionId: string): Promise<Renewal | null> {
  const sub = await stripe.subscriptions.retrieve(subscriptionId);
  if (sub.status === "canceled" || sub.status === "incomplete" || sub.status === "incomplete_expired") return null;
  const periodEnd = subscriptionPeriodEnd(sub);
  if (sub.cancel_at) return { kind: "ends", date: isoDate(sub.cancel_at) };
  if (sub.cancel_at_period_end && periodEnd) return { kind: "ends", date: periodEnd.toISOString().slice(0, 10) };
  if (!periodEnd) return null;
  // The preview is Stripe's own calculation, so it is right for old prices,
  // discounts and credits alike.
  const preview = await stripe.invoices.createPreview({ subscription: sub.id }).catch(() => null);
  return {
    kind: "renews",
    date: periodEnd.toISOString().slice(0, 10),
    amountCents: preview?.amount_due ?? null,
    currency: preview?.currency ?? sub.currency,
  };
}
