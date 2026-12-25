"use client";

import { useTranslations } from "next-intl";
import {
  EARLY_BIRD,
  formatUsdCents,
  introPriceCents,
  isEarlyBirdPlan,
  isIntroOfferPlan,
  isPricedPlanId,
  planPriceCents,
  type BillingInterval,
  type Plan,
} from "@/lib/billing";

type Props = {
  plan: Plan;
  interval: BillingInterval;
  size?: "lg" | "md";
  /** This customer may pay the first-month price. */
  introEligible?: boolean;
  /** Offers for new subscriptions don't apply when changing an existing one. */
  showEarlyBird?: boolean;
};

export default function PlanPrice({
  plan,
  interval,
  size = "lg",
  introEligible = false,
  showEarlyBird = true,
}: Props) {
  const t = useTranslations("pricing");
  const amountClass =
    size === "lg"
      ? "text-[2.75rem] font-medium leading-none tracking-tight text-navy"
      : "font-display text-2xl font-bold tabular-nums text-ink";
  const noteClass = "mt-2 min-h-8 text-xs leading-snug";

  if (plan.id === "enterprise") {
    return (
      <div>
        <p className={size === "lg" ? "flex min-h-11 items-center text-3xl font-medium leading-none tracking-tight text-navy" : amountClass}>
          {t("contactUs")}
        </p>
        <p className={noteClass} />
      </div>
    );
  }

  if (!isPricedPlanId(plan.id)) {
    return (
      <div>
        <p>
          <span className={amountClass}>{plan.priceLabel}</span>
          <span className="text-sm text-ink-dim"> {t("forever")}</span>
        </p>
        <p className={`${noteClass} text-ink-dim`}>{t("noCard")}</p>
      </div>
    );
  }

  const monthly = planPriceCents(plan.id, "month");
  if (interval === "year") {
    const yearly = planPriceCents(plan.id, "year");
    return (
      <div>
        <p className="flex flex-wrap items-baseline gap-x-2">
          <span className={amountClass}>{formatUsdCents(Math.round(yearly / 12))}</span>
          <span className="text-sm text-ink-dim">{t("perMonth")}</span>
        </p>
        <p className={`${noteClass} font-semibold ${size === "lg" ? "text-cyan" : "text-emerald-700"}`}>
          <span className="mr-1.5 font-normal text-ink-dim line-through">{formatUsdCents(monthly)}</span>
          {t("billedYearly", { amount: formatUsdCents(yearly) })}
        </p>
      </div>
    );
  }

  if (introEligible && isIntroOfferPlan(plan.id, interval)) {
    return (
      <div data-testid="intro-price">
        <p className="flex min-h-11 flex-wrap items-center gap-x-3 gap-y-1">
          <span className={amountClass}>{formatUsdCents(introPriceCents())}</span>
          <span className="text-sm leading-snug">
            <span className="block text-ink-muted">{t("introFirstMonth")}</span>
            <span className="block font-semibold text-ink">
              {t("introThen", { price: formatUsdCents(monthly) })}
            </span>
          </span>
        </p>
        <p className={noteClass} />
      </div>
    );
  }

  return (
    <div>
      <p>
        <span className={amountClass}>{formatUsdCents(monthly)}</span>
        <span className="text-sm text-ink-dim"> {t("perMonth")}</span>
      </p>
      <p className={`${noteClass} font-semibold text-cyan`}>
        {showEarlyBird && isEarlyBirdPlan(plan.id, interval)
          ? t("earlyBirdPrice", {
              amount: formatUsdCents(Math.round((monthly * (100 - EARLY_BIRD.percentOff)) / 100)),
              months: EARLY_BIRD.durationMonths,
            })
          : ""}
      </p>
    </div>
  );
}
