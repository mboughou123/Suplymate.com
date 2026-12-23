import type Stripe from "stripe";
import { isPaidPlanId, normalizePlanId, planForStripePriceId, type PlanId } from "@/lib/billing";

export const HANDLED_BILLING_EVENTS = [
  "checkout.session.completed",
  "checkout.session.async_payment_succeeded",
  "customer.subscription.created",
  "customer.subscription.updated",
  "customer.subscription.deleted",
  "invoice.paid",
  "invoice.payment_failed",
] as const;

export type HandledBillingEvent = (typeof HANDLED_BILLING_EVENTS)[number];

export function isHandledBillingEvent(type: string): type is HandledBillingEvent {
  return (HANDLED_BILLING_EVENTS as readonly string[]).includes(type);
}

const ENTITLED_STATUSES: ReadonlySet<Stripe.Subscription.Status> = new Set([
  "active",
  "trialing",
  "past_due",
]);

export type SubscriptionEntitlement = {
  entitled: boolean;
  plan: PlanId;
  planStatus: string;
  stripeSubscriptionId: string;
  stripePriceId: string | null;
  currentPeriodEnd: Date | null;
  customerId: string;
};

export function subscriptionPeriodEnd(sub: Stripe.Subscription): Date | null {
  const fromItem = sub.items.data[0]?.current_period_end;
  const legacy = (sub as unknown as { current_period_end?: number }).current_period_end;
  const seconds = fromItem ?? legacy;
  if (!seconds) return null;
  return new Date(seconds * 1000);
}

export function subscriptionCustomerId(sub: Stripe.Subscription): string {
  return typeof sub.customer === "string" ? sub.customer : sub.customer.id;
}

// Prices replaced in the catalogue are no longer in env, so subscriptions still
// billed on them fall back to the plan our Checkout stamped on the subscription
// (or the catalogue script stamped on the price).
function subscriptionPlan(sub: Stripe.Subscription): PlanId {
  const price = sub.items.data[0]?.price;
  const fromEnv = planForStripePriceId(price?.id);
  if (fromEnv !== "free") return fromEnv;
  // The price wins: subscription metadata keeps the original plan after an upgrade.
  for (const candidate of [price?.metadata?.plan, sub.metadata?.plan]) {
    const plan = normalizePlanId(candidate);
    if (isPaidPlanId(plan)) return plan;
  }
  return "free";
}

/**
 * Bank debits can make a subscription `active` (then `past_due`) before any
 * money arrives. Needs `latest_invoice` expanded; unexpanded reads as settled.
 */
function firstPaymentPending(sub: Stripe.Subscription): boolean {
  const invoice = sub.latest_invoice;
  if (!invoice || typeof invoice === "string") return false;
  return invoice.billing_reason === "subscription_create" && invoice.amount_due > 0 && invoice.status !== "paid";
}

/** A real payment towards a subscription (a $0 trial invoice doesn't count). */
export function isPaidSubscriptionInvoice(invoice: Stripe.Invoice): boolean {
  return invoice.status === "paid" && invoice.amount_paid > 0 && invoiceSubscriptionId(invoice) !== null;
}

/**
 * Whether an event may change the account. An abandoned or ended subscription
 * must not take away access that a different, current one provides.
 */
export function shouldApplyEntitlement(
  user: { plan: string; stripeSubscriptionId: string | null },
  next: Pick<SubscriptionEntitlement, "entitled" | "stripeSubscriptionId">,
): boolean {
  if (next.entitled || !user.stripeSubscriptionId) return true;
  return user.stripeSubscriptionId === next.stripeSubscriptionId || normalizePlanId(user.plan) === "free";
}

export function subscriptionEntitlement(sub: Stripe.Subscription): SubscriptionEntitlement {
  const priceId = sub.items.data[0]?.price?.id ?? null;
  const plan = ENTITLED_STATUSES.has(sub.status) ? subscriptionPlan(sub) : "free";
  const entitled = plan !== "free" && !(plan === "basic" && firstPaymentPending(sub));
  return {
    entitled,
    plan: entitled ? plan : "free",
    planStatus: sub.status,
    stripeSubscriptionId: sub.id,
    stripePriceId: priceId,
    currentPeriodEnd: subscriptionPeriodEnd(sub),
    customerId: subscriptionCustomerId(sub),
  };
}

export function invoiceSubscriptionId(invoice: Stripe.Invoice): string | null {
  const parentSub = invoice.parent?.subscription_details?.subscription;
  if (parentSub) {
    return typeof parentSub === "string" ? parentSub : parentSub.id;
  }
  const legacy = (invoice as unknown as { subscription?: string | { id: string } | null }).subscription;
  if (!legacy) return null;
  return typeof legacy === "string" ? legacy : legacy.id;
}

export function checkoutSubscriptionId(session: Stripe.Checkout.Session): string | null {
  if (!session.subscription) return null;
  return typeof session.subscription === "string" ? session.subscription : session.subscription.id;
}
