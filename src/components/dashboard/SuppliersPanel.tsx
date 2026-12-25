import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Lightbulb } from "lucide-react";
import SupplierLogo from "@/components/SupplierLogo";
import type { Insight } from "@/lib/dashboard";
import DashboardCard from "./DashboardCard";

export type SupplierRow = {
  id: string | null;
  name: string;
  detail: string;
  logoUrl: string | null;
  initials: string;
  /** Requests sent to this supplier; null for directory suggestions. */
  requests: number | null;
  share: number;
};

export default async function SuppliersPanel({ rows, own, insight }: { rows: SupplierRow[]; own: boolean; insight: Insight }) {
  const t = await getTranslations("dashboard");
  const text =
    insight.kind === "expiring"
      ? t("workspace.insightExpiring", { supplier: insight.supplier, days: insight.days })
      : insight.kind === "review"
        ? t("quotesToReview", { count: insight.count })
        : insight.kind === "price"
          ? t("workspace.insightPrice", { material: insight.material, change: insight.change })
          : t("workspace.insightStart");

  return (
    <DashboardCard
      title={own ? t("workspace.yourSuppliers") : t("topSuppliersTitle")}
      action={{ label: t("scoutSuppliers"), href: "/suppliers" }}
      className="flex-1"
    >
      <Link href={insight.href} className="mb-2 flex gap-3 rounded-2xl border border-cyan/15 bg-[#DCEBFA] p-3.5 transition hover:border-cyan/40">
        <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-cyan" aria-hidden />
        <span className="min-w-0">
          <span className="block text-sm font-semibold text-ink">{t("workspace.insight")}</span>
          <span className="mt-0.5 block text-xs leading-relaxed text-ink-muted">{text}</span>
        </span>
      </Link>
      <ul className="space-y-2">
        {rows.map((s) => {
          const body = (
            <>
              <SupplierLogo logoUrl={s.logoUrl} initials={s.initials} name={s.name} compact className="h-9 w-9 rounded-lg text-xs" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-ink">{s.name}</span>
                <span className="block truncate text-xs text-ink-muted">{s.detail}</span>
              </span>
              {s.requests !== null && (
                <span className="shrink-0 text-end text-xs text-ink-muted">
                  {s.requests > 0 ? (
                    <>
                      <span className="block text-sm font-medium tabular-nums text-ink">{s.share}%</span>
                      {t("workspace.requestCount", { count: s.requests })}
                    </>
                  ) : (
                    t("workspace.saved")
                  )}
                </span>
              )}
            </>
          );
          const row = "flex items-center gap-3 rounded-2xl bg-white px-3.5 py-2.5";
          return (
            <li key={s.id ?? s.name}>
              {s.id ? (
                <Link href={`/supplier/${s.id}`} className={`${row} transition hover:bg-white/70`}>{body}</Link>
              ) : (
                <div className={row}>{body}</div>
              )}
            </li>
          );
        })}
      </ul>
    </DashboardCard>
  );
}
