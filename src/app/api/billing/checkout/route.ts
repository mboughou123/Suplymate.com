import { NextResponse } from "next/server";
import { getTranslations } from "next-intl/server";
import { auth } from "@/auth";
import { hasLocale } from "next-intl";
import { routing } from "@/i18n/routing";
import { prisma } from "@/lib/prisma";
import { getStripe, siteUrl } from "@/lib/stripe";
import { buildSubscriptionCheckoutParams, type CheckoutDiscount } from "@/lib/stripe-checkout";
import {
  earlyBirdDiscount,
  introDiscount,
  lookupPromotionCode,
  normalizePromotionCode,
} from "@/lib/stripe-discounts";
import { isIntroEligible, liveSubscription } from "@/lib/intro-offer";
import {
  earlyBirdCouponId,
  formatUsdCents,
  introPriceCents,
  isIntroOfferPlan,
  isPricedPlanId,
  isStripeConfigured,
  normalizeBillingInterval,
  planPriceCents,
  stripePriceIdFor,
  trialDaysFor,
  type PlanId,
} from "@/lib/billing";

export const dynamic = "force-dynamic";

// Start a Stripe Checkout session for a paid plan. The browser NEVER changes
// the plan — checkout only initiates payment; the webhook is the source of truth.
export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id || !session.user.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isStripeConfigured()) {
    return NextResponse.json(
      { error: "Billing is not configured yet. Please check back soon." },
      { status: 503 },
    );
  }
  const stripe = getStripe();
  if (!stripe) {
    return NextResponse.json({ error: "Billing is not configured." }, { status: 503 });
  }

  const body = await request.json().catch(() => ({}));
  const plan = String(body.plan || "") as PlanId;
  const interval = normalizeBillingInterval(body.interval);
  // Enterprise is arranged with us, even if a Stripe price for it still exists.
  if (plan === "enterprise") {
    return NextResponse.json({ error: "Please contact us about the Enterprise plan." }, { status: 400 });
  }
  const priceId = stripePriceIdFor(plan, interval);
  if (!priceId) {
    return NextResponse.json(
      {
        error:
          interval === "year"
            ? "Annual billing is not available for this plan yet."
            : "Unknown or unconfigured plan.",
      },
      { status: 400 },
    );
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { stripeCustomerId: true, email: true, firstPaidAt: true },
  });
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let discount: CheckoutDiscount | null = null;
  const rawCode = typeof body.coupon === "string" ? body.coupon.trim() : "";
  if (rawCode) {
    const code = normalizePromotionCode(rawCode);
    const lookup = code ? await lookupPromotionCode(stripe, code) : null;
    // The early-bird offer no longer covers Basic, even as a typed code.
    const refused = lookup?.ok && plan === "basic" && lookup.couponId === earlyBirdCouponId();
    if (!lookup || !lookup.ok || refused) {
      return NextResponse.json(
        {
          error: lookup && !lookup.ok ? lookup.error : "That coupon code is not valid for this plan.",
          code: "invalid_coupon",
        },
        { status: 400 },
      );
    }
    discount = lookup.discount;
  }

  try {
    // Never sell a plan at a price other than the one on the page (e.g. the site
    // deployed before STRIPE_PRICE_BASIC points at the $24.95 price).
    if (!isPricedPlanId(plan)) throw new Error(`Not a plan sold on the site: ${plan}`);
    const { unit_amount } = await stripe.prices.retrieve(priceId);
    if (unit_amount !== planPriceCents(plan, interval)) {
      throw new Error(`Stripe price ${priceId} is ${unit_amount}, the site shows ${planPriceCents(plan, interval)}`);
    }

    // An existing subscription is changed, never doubled. Stripe's confirmation
    // page shows the prorated amount before the customer agrees to it.
    const current = user.stripeCustomerId ? await liveSubscription(stripe, user.stripeCustomerId) : null;
    if (current && user.stripeCustomerId) {
      const item = current.items.data[0];
      if (item.price.id === priceId) {
        return NextResponse.json({ error: "You are already on this plan." }, { status: 409 });
      }
      const portal = await stripe.billingPortal.sessions.create({
        customer: user.stripeCustomerId,
        ...(process.env.STRIPE_PORTAL_CONFIGURATION
          ? { configuration: process.env.STRIPE_PORTAL_CONFIGURATION }
          : {}),
        return_url: `${siteUrl()}/settings/subscription`,
        flow_data: {
          type: "subscription_update_confirm",
          subscription_update_confirm: {
            subscription: current.id,
            items: [{ id: item.id, price: priceId, quantity: 1 }],
            ...(discount
              ? {
                  discounts: [
                    discount.kind === "promotion_code"
                      ? { promotion_code: discount.id }
                      : { coupon: discount.id },
                  ],
                }
              : {}),
          },
        },
      });
      return NextResponse.json({ url: portal.url });
    }

    let introApplied = false;
    if (!discount && isIntroOfferPlan(plan, interval)) {
      introApplied = await isIntroEligible(stripe, user);
      if (!introApplied && body.intro === true) {
        // The page showed $9 (stale tab, or paid meanwhile): show $24.95 first.
        return NextResponse.json(
          { error: "The first-month offer is for new customers only.", code: "intro_unavailable" },
          { status: 409 },
        );
      }
      if (introApplied) discount = await introDiscount(stripe);
    } else if (!discount) {
      discount = await earlyBirdDiscount(stripe, plan, interval);
    }

    let customerId = user.stripeCustomerId;
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: session.user.email,
        metadata: { userId: session.user.id },
      });
      customerId = customer.id;
      await prisma.user.update({
        where: { id: session.user.id },
        data: { stripeCustomerId: customerId },
      });
    }

    let terms: string | null = null;
    if (isIntroOfferPlan(plan, interval) && (introApplied || !discount)) {
      const locale = hasLocale(routing.locales, body.locale) ? body.locale : routing.defaultLocale;
      const t = await getTranslations({ locale, namespace: "pricing" });
      const price = formatUsdCents(planPriceCents("basic", "month"));
      terms = introApplied
        ? t("introTerms", { intro: formatUsdCents(introPriceCents()), price })
        : t("regularTerms", { price });
    }

    const checkout = await stripe.checkout.sessions.create(
      buildSubscriptionCheckoutParams({
        customerId,
        priceId,
        userId: session.user.id,
        plan,
        trialDays: trialDaysFor(plan, interval),
        interval,
        discount,
        allowPromotionCodes: plan !== "basic",
        terms,
        successUrl: `${siteUrl()}/settings/subscription?checkout=success`,
        cancelUrl: `${siteUrl()}/settings/subscription?checkout=cancelled`,
      }),
    );

    // Only the newest Checkout page stays payable, so two open tabs can't start
    // two subscriptions or use the first-month offer twice.
    const open = await stripe.checkout.sessions.list({ customer: customerId, status: "open", limit: 100 });
    for (const other of open.data) {
      if (other.id !== checkout.id) await stripe.checkout.sessions.expire(other.id).catch(() => null);
    }

    return NextResponse.json({ url: checkout.url });
  } catch (err) {
    console.error("[billing/checkout] failed:", err instanceof Error ? err.message : err);
    return NextResponse.json(
      {
        error: rawCode
          ? "Stripe could not apply that discount to this plan. Check the code or try without it."
          : "Could not start checkout. Please try again.",
      },
      { status: 502 },
    );
  }
}
