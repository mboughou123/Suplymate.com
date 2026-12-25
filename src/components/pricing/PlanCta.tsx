"use client";

import { Link } from "@/i18n/navigation";
import type { BillingInterval, PlanCta } from "@/lib/billing";

type Props = {
  plan: string;
  cta: PlanCta;
  signedIn: boolean;
  interval?: BillingInterval;
  /** Solid button for the plan we lead with; outlined for the others. */
  featured?: boolean;
  labels: { free: string; trial: string; sales: string; subscribe: string };
};

const BASE_CLASS =
  "flex w-full items-center justify-center rounded-full px-5 py-3 text-sm font-medium transition active:translate-y-px";
const SOLID_CLASS = `${BASE_CLASS} bg-neutral-900 text-white hover:bg-neutral-700`;
const OUTLINE_CLASS = `${BASE_CLASS} border border-neutral-300 text-neutral-900 hover:border-neutral-400 hover:bg-white`;

/**
 * Public pricing CTA. Signed-out users go to signup (plan remembered in the
 * query); signed-in users go to Settings → Subscription where Stripe checkout
 * is initiated. No payment is ever faked here.
 */
export default function PlanCta({ plan, cta, signedIn, interval = "month", featured = false, labels }: Props) {
  const buttonClass = featured ? SOLID_CLASS : OUTLINE_CLASS;
  switch (cta) {
    case "sales":
      return (
        <Link href="/contact" className={buttonClass}>
          {labels.sales}
        </Link>
      );
    case "free":
      return (
        <Link href={signedIn ? "/dashboard" : "/signup"} className={buttonClass}>
          {labels.free}
        </Link>
      );
    case "trial":
    case "subscribe": {
      const query = `plan=${plan}${interval === "year" ? "&interval=year" : ""}`;
      const href = signedIn ? `/settings/subscription?${query}` : `/signup?${query}`;
      return (
        <Link href={href} className={buttonClass}>
          {cta === "subscribe" ? labels.subscribe : labels.trial}
        </Link>
      );
    }
    default: {
      const _never: never = cta;
      return _never;
    }
  }
}
