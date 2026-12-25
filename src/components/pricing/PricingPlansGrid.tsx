"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Check, Clock } from "lucide-react";
import {
  EARLY_BIRD,
  PLANS,
  TRIAL_DAYS,
  formatUsdCents,
  introPriceCents,
  isIntroOfferPlan,
  planPriceCents,
  trialDaysFor,
  type BillingInterval,
  type PlanId,
} from "@/lib/billing";
import { planCopy } from "@/lib/plan-copy";
import PlanCta from "@/components/pricing/PlanCta";
import PlanPrice from "@/components/pricing/PlanPrice";
import BillingIntervalToggle from "@/components/pricing/BillingIntervalToggle";

type Props = { signedIn: boolean; introEligible: boolean };

const INHERITS_FROM: Partial<Record<PlanId, string>> = { premium: "Basic", enterprise: "Pro" };

export default function PricingPlansGrid({ signedIn, introEligible }: Props) {
  const t = useTranslations("pricing");
  const plans = useTranslations("plans");
  const [interval, setBillingInterval] = useState<BillingInterval>("month");
  const intro = formatUsdCents(introPriceCents());

  return (
    <>
      <div className="flex flex-col items-center gap-4">
        <BillingIntervalToggle value={interval} onChange={setBillingInterval} />
        <p className="inline-flex max-w-2xl items-start gap-2 rounded-xl border border-neutral-200 bg-neutral-100 px-4 py-2.5 text-start text-sm text-neutral-800">
          <Clock className="mt-0.5 h-4 w-4 shrink-0 text-neutral-500" aria-hidden />
          <span>
            <strong className="font-semibold">{t("earlyBirdTitle")}</strong>{" "}
            {t("earlyBirdBody", {
              percent: EARLY_BIRD.percentOff,
              months: EARLY_BIRD.durationMonths,
              spots: EARLY_BIRD.maxRedemptions,
            })}
          </span>
        </p>
      </div>

      <div className="mt-8 grid overflow-hidden border border-neutral-200 bg-neutral-200 [gap:1px] md:grid-cols-2 xl:grid-cols-4">
        {PLANS.map((plan) => {
          const basicMonthly = isIntroOfferPlan(plan.id, interval);
          const offer = basicMonthly && introEligible;
          const featured = plan.id === "basic";
          const trialDays = trialDaysFor(plan.id, interval);
          const copy = planCopy(plans, plan.id);
          // "Everything in Basic" is the heading of the list, not one of its items.
          const inherits = INHERITS_FROM[plan.id];
          const features = copy.features.filter((f) => f.key !== "inherits");
          const price = formatUsdCents(planPriceCents("basic", "month"));
          return (
            <article
              key={plan.id}
              data-testid={`plan-${plan.id}`}
              className={`flex flex-col px-6 pb-8 ${featured ? "bg-white" : "bg-neutral-100"}`}
            >
              <div className="flex h-9 justify-end">
                {offer && (
                  <span className="flex items-center bg-neutral-900 px-3 text-xs font-medium text-white">
                    {t("introBadge", { intro })}
                  </span>
                )}
                {plan.highlighted && (
                  <span className="flex items-center text-xs font-medium text-neutral-500">{t("mostPopular")}</span>
                )}
              </div>
              <h2 className="mt-2 text-xl font-medium text-neutral-900">{plan.name}</h2>
              <p className="mt-2 text-sm leading-relaxed text-neutral-500 md:min-h-[5.75rem]">
                {copy.audience} {copy.description}
              </p>
              <div className="mt-6">
                <PlanPrice plan={plan} interval={interval} introEligible={introEligible} />
              </div>
              <div className="mt-3">
                <PlanCta
                  plan={plan.id}
                  cta={plan.cta}
                  signedIn={signedIn}
                  interval={interval}
                  featured={featured}
                  labels={{
                    free: t("ctaFree"),
                    trial: offer ? t("introCta", { intro }) : trialDays > 0 ? t("ctaTrial") : t("ctaSubscribe"),
                    sales: t("ctaSales"),
                    subscribe: t("ctaSubscribe"),
                  }}
                />
              </div>
              <p className="mt-3 text-xs leading-relaxed text-neutral-500 md:min-h-[3.75rem]">
                {offer
                  ? t("introTerms", { intro, price })
                  : basicMonthly
                    ? t("regularTerms", { price })
                    : trialDays > 0
                      ? t("trialLine", { days: TRIAL_DAYS })
                      : ""}
              </p>
              <div className="mt-4 border-t border-neutral-200 pt-6">
                {inherits && (
                  <p className="mb-4 text-sm font-medium text-neutral-600">{t("everythingIn", { plan: inherits })}</p>
                )}
                <ul className="space-y-3.5">
                  {features.map((f) => (
                    <li key={f.key} className="flex items-start gap-2.5 text-sm text-neutral-500">
                      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-neutral-900 text-white">
                        <Check className="h-2.5 w-2.5" strokeWidth={3.5} aria-hidden />
                      </span>
                      {f.text}
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
