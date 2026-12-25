import { getTranslations } from "next-intl/server";
import type { QuoteValue } from "@/lib/dashboard";
import DashboardCard from "./DashboardCard";

export default async function QuoteValueCard({ value, locale }: { value: QuoteValue | null; locale: string }) {
  const t = await getTranslations("dashboard.workspace");
  const money = (n: number) =>
    new Intl.NumberFormat(locale, { style: "currency", currency: value?.currency ?? "USD", maximumFractionDigits: 0 }).format(n);

  return (
    <DashboardCard title={t("quoteValue")} description={t("quoteValueHint")} action={{ label: t("viewOrders"), href: "/purchase-orders" }}>
      {value ? (
        <div className="px-3 pb-3">
          <p className="font-display text-3xl font-semibold tabular-nums text-ink">{money(value.total)}</p>
          <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
            {[
              { label: t("accepted"), amount: value.accepted, share: value.acceptedShare },
              { label: t("toDecide"), amount: value.pending, share: 100 - value.acceptedShare },
            ].map((part) => (
              <div key={part.label} className="min-w-0 border-s border-slate-300 ps-3">
                <p className="text-xs text-ink-muted">{part.label}</p>
                <p className="mt-4 flex flex-wrap items-center gap-2 font-semibold tabular-nums text-ink">
                  {money(part.amount)}
                  <span className="rounded-full bg-white px-2 py-0.5 text-xs font-medium text-ink-muted">{part.share}%</span>
                </p>
              </div>
            ))}
          </div>
          <div
            aria-hidden
            className="mt-3 flex h-6 gap-1.5 overflow-hidden rounded-md"
          >
            {value.acceptedShare > 0 && (
              <span className="rounded-md bg-gradient-to-r from-cyan-glow/20 to-cyan" style={{ width: `${value.acceptedShare}%` }} />
            )}
            <span className="flex-1 bg-[repeating-linear-gradient(90deg,#b7c9dc_0_1px,transparent_1px_5px)]" />
          </div>
          {value.otherCurrencies > 0 && (
            <p className="mt-3 text-xs text-ink-muted">{t("otherCurrencies", { count: value.otherCurrencies })}</p>
          )}
        </div>
      ) : (
        <p className="px-3 pb-4 text-sm text-ink-muted">{t("noQuotes")}</p>
      )}
    </DashboardCard>
  );
}
