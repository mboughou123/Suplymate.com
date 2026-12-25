import type Stripe from "stripe";
import {
  INTRO_OFFER,
  earlyBirdCouponId,
  introCouponId,
  isEarlyBirdPlan,
  type BillingInterval,
  type PlanId,
} from "@/lib/billing";
import type { CheckoutDiscount } from "@/lib/stripe-checkout";

const CODE_PATTERN = /^[A-Za-z0-9-]{3,40}$/;

export function normalizePromotionCode(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const code = raw.trim();
  return CODE_PATTERN.test(code) ? code : null;
}

function couponOf(promo: Stripe.PromotionCode): Stripe.Coupon | null {
  const coupon = promo.promotion?.coupon;
  return coupon && typeof coupon === "object" ? coupon : null;
}

/** 100% off for the life of the subscription: nothing will ever be charged. */
export function couponWaivesPayment(coupon: Stripe.Coupon | null): boolean {
  return Boolean(coupon && coupon.valid && coupon.percent_off === 100 && coupon.duration === "forever");
}

export type PromotionLookup =
  | { ok: true; discount: CheckoutDiscount; couponId: string | null; percentOff: number | null; amountOff: number | null }
  | { ok: false; error: string };

/** Resolve a customer-typed code to an active Stripe promotion code. */
export async function lookupPromotionCode(stripe: Stripe, code: string): Promise<PromotionLookup> {
  const found = await stripe.promotionCodes.list({
    code,
    active: true,
    limit: 1,
    expand: ["data.promotion.coupon"],
  });
  const promo = found.data[0];
  const coupon = promo ? couponOf(promo) : null;
  if (!promo || (coupon && !coupon.valid)) {
    return { ok: false, error: "That coupon code is not valid or has expired." };
  }
  return {
    ok: true,
    discount: { kind: "promotion_code", id: promo.id, waivesPayment: couponWaivesPayment(coupon) },
    couponId: coupon?.id ?? null,
    percentOff: coupon?.percent_off ?? null,
    amountOff: coupon?.amount_off ?? null,
  };
}

/** The early-bird coupon, while it still has redemptions left (Pro and Enterprise monthly only). */
export async function earlyBirdDiscount(
  stripe: Stripe,
  plan: PlanId,
  interval: BillingInterval,
): Promise<CheckoutDiscount | null> {
  if (!isEarlyBirdPlan(plan, interval)) return null;
  try {
    const coupon = await stripe.coupons.retrieve(earlyBirdCouponId());
    return coupon.valid ? { kind: "coupon", id: coupon.id, waivesPayment: false } : null;
  } catch {
    return null;
  }
}

/**
 * The first-month coupon, only if Stripe holds exactly what the site advertises:
 * $20 off, once, limited to a product. Throws otherwise, so a misconfigured
 * coupon stops checkout instead of charging a price the customer never saw.
 */
export async function introDiscount(stripe: Stripe): Promise<CheckoutDiscount> {
  const coupon = await stripe.coupons.retrieve(introCouponId(), { expand: ["applies_to"] });
  const matches =
    coupon.valid &&
    coupon.amount_off === INTRO_OFFER.amountOffCents &&
    coupon.currency === "usd" &&
    coupon.duration === "once" &&
    (coupon.applies_to?.products.length ?? 0) > 0;
  if (!matches) throw new Error(`Intro coupon ${coupon.id} does not match the advertised offer`);
  return { kind: "coupon", id: coupon.id, waivesPayment: false };
}
