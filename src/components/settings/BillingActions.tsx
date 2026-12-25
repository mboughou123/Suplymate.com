"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { BillingInterval, PlanCta } from "@/lib/billing";

// Checkout / manage-billing actions. The browser only *initiates* billing —
// plan changes are applied by the Stripe webhook (source of truth).

export function ManageBillingButton({
  configured,
  label = "Manage subscription",
}: {
  configured: boolean;
  label?: string;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const go = async () => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/billing/portal", { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.url) window.location.href = data.url;
      else setError(data.error || "Unable to open the billing portal.");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  };
  if (!configured) {
    return (
      <button
        type="button"
        disabled
        title="Billing not available yet"
        className="cursor-not-allowed rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white/50"
      >
        {label}
      </button>
    );
  }
  return (
    <div className="text-right">
      <button
        type="button"
        onClick={go}
        disabled={busy}
        className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/15 disabled:opacity-60"
      >
        {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
        {label}
      </button>
      {error && <p className="mt-2 text-xs text-red-300">{error}</p>}
    </div>
  );
}

type Labels = { current: string; trial: string; upgrade: string; sales: string };

export function UpgradeButton({
  plan,
  cta,
  current,
  configured,
  autoStart = false,
  intro = false,
  onIntroUnavailable,
  interval = "month",
  coupon = null,
  labels,
}: {
  plan: string;
  cta: PlanCta;
  current: boolean;
  configured: boolean;
  interval?: BillingInterval;
  /** The first-month price is on screen; the server refuses rather than charge more. */
  intro?: boolean;
  onIntroUnavailable?: () => void;
  /** Coupon / promotion code applied at Checkout instead of any automatic offer. */
  coupon?: string | null;
  /** Start checkout on mount (plan picked on /pricing before signing up). */
  autoStart?: boolean;
  labels: Labels;
}) {
  const locale = useLocale();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const go = async () => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan, interval, locale, intro, ...(coupon ? { coupon } : {}) }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.url) window.location.href = data.url;
      else if (data.code === "intro_unavailable" && onIntroUnavailable) onIntroUnavailable();
      else setError(data.error || "Unable to start checkout.");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const started = useRef(false);
  const canCheckout = configured && !current && (cta === "trial" || cta === "subscribe");
  useEffect(() => {
    if (!autoStart || !canCheckout || started.current) return;
    started.current = true;
    void go();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStart, canCheckout]);

  const disabledClass =
    "mt-5 w-full cursor-default rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-ink-dim";

  if (current) {
    return (
      <button type="button" disabled className={disabledClass}>
        {labels.current}
      </button>
    );
  }

  switch (cta) {
    case "sales":
      return (
        <Link href="/contact" className="btn-primary mt-5 w-full">
          {labels.sales}
        </Link>
      );
    case "free":
      return (
        <button type="button" disabled className={disabledClass}>
          {labels.current}
        </button>
      );
    case "trial":
    case "subscribe": {
      const label = cta === "subscribe" ? labels.upgrade : labels.trial;
      if (!configured) {
        return (
          <button
            type="button"
            disabled
            title="Billing not available yet"
            className={`${disabledClass} cursor-not-allowed`}
          >
            {label}
          </button>
        );
      }
      return (
        <div className="mt-5">
          <button type="button" onClick={go} disabled={busy} className="btn-primary w-full disabled:opacity-60">
            {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
            {label}
          </button>
          {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
        </div>
      );
    }
    default: {
      const _never: never = cta;
      return _never;
    }
  }
}
