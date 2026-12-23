import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { prisma } from "@/lib/prisma";
import { getStripe } from "@/lib/stripe";
import { recordAudit } from "@/lib/audit";
import {
  checkoutSubscriptionId,
  invoiceSubscriptionId,
  isPaidSubscriptionInvoice,
  isHandledBillingEvent,
  shouldApplyEntitlement,
  subscriptionEntitlement,
  type HandledBillingEvent,
} from "@/lib/stripe-webhooks";

export const dynamic = "force-dynamic";
// Stripe needs the raw, unparsed body to verify the signature.
export const runtime = "nodejs";

// Always re-read the subscription: Stripe does not guarantee event order, so the
// copy inside an event can be older than what we already stored.
async function applySubscription(subscriptionId: string, stripe: Stripe) {
  const sub = await stripe.subscriptions.retrieve(subscriptionId, { expand: ["latest_invoice"] });
  const entitlement = subscriptionEntitlement(sub);
  const user = await prisma.user.findFirst({
    where: { stripeCustomerId: entitlement.customerId },
  });
  if (!user || !shouldApplyEntitlement(user, entitlement)) return;

  await prisma.user.update({
    where: { id: user.id },
    data: {
      plan: entitlement.plan,
      planStatus: entitlement.planStatus,
      stripeSubscriptionId: entitlement.stripeSubscriptionId,
      stripePriceId: entitlement.stripePriceId,
      currentPeriodEnd: entitlement.currentPeriodEnd,
    },
  });
  await recordAudit({
    actorId: user.id,
    action: "billing.subscription",
    targetType: "USER",
    targetId: user.id,
    detail: { plan: entitlement.plan, status: entitlement.planStatus },
  });
}

async function applyInvoice(invoice: Stripe.Invoice, stripe: Stripe) {
  const subId = invoiceSubscriptionId(invoice);
  if (!subId) return;
  const customerId = typeof invoice.customer === "string" ? invoice.customer : invoice.customer?.id;
  if (customerId && isPaidSubscriptionInvoice(invoice)) {
    await prisma.user.updateMany({
      where: { stripeCustomerId: customerId, firstPaidAt: null },
      data: { firstPaidAt: new Date(invoice.created * 1000) },
    });
  }
  await applySubscription(subId, stripe);
}

async function handleEvent(event: Stripe.Event, stripe: Stripe): Promise<void> {
  if (!isHandledBillingEvent(event.type)) return;
  const type: HandledBillingEvent = event.type;
  switch (type) {
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded": {
      const sessionObj = event.data.object as Stripe.Checkout.Session;
      const subId = checkoutSubscriptionId(sessionObj);
      if (subId) await applySubscription(subId, stripe);
      break;
    }
    case "customer.subscription.created":
    case "customer.subscription.updated":
    case "customer.subscription.deleted": {
      await applySubscription((event.data.object as Stripe.Subscription).id, stripe);
      break;
    }
    case "invoice.paid":
    case "invoice.payment_failed": {
      await applyInvoice(event.data.object as Stripe.Invoice, stripe);
      break;
    }
    default: {
      const _never: never = type;
      void _never;
      break;
    }
  }
}

export async function POST(request: Request) {
  const stripe = getStripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !secret) {
    return NextResponse.json({ error: "Billing not configured" }, { status: 503 });
  }

  const sig = request.headers.get("stripe-signature");
  if (!sig) return NextResponse.json({ error: "Missing signature" }, { status: 400 });

  const raw = await request.text();
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(raw, sig, secret);
  } catch (err) {
    return NextResponse.json(
      {
        error: `Webhook signature verification failed: ${err instanceof Error ? err.message : "unknown"}`,
      },
      { status: 400 },
    );
  }

  try {
    await handleEvent(event, stripe);
  } catch (err) {
    console.error(
      "[stripe:webhook] handler failed",
      event.type,
      err instanceof Error ? err.message : "unknown",
    );
    return NextResponse.json({ error: "Handler failed" }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
