import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ChevronRight, FileText, MapPin, Package } from "lucide-react";
import CopyRef from "./CopyRef";
import DashboardCard from "./DashboardCard";
import StatusPill, { type StatusTone } from "./StatusPill";
import type { RecentRfq, RfqStatus } from "./types";

const TONE: Record<RfqStatus, StatusTone> = {
  open: "neutral",
  submitted: "info",
  quoted: "accent",
  closed: "success",
  expired: "muted",
  cancelled: "muted",
};

export default async function LatestRequests({ rfqs, locale }: { rfqs: RecentRfq[]; locale: string }) {
  const t = await getTranslations("dashboard");
  const date = new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", year: "numeric" });

  return (
    <DashboardCard
      title={t("recentRfqsTitle")}
      action={rfqs.length ? { label: t("viewAllRfqs"), href: "/rfqs" } : undefined}
      className="flex-1"
    >
      {rfqs.length ? (
        <ul className="space-y-2">
          {rfqs.map((r) => {
            const ref = r.publicRef ?? r.id.slice(0, 8).toUpperCase();
            return (
              <li key={r.id} className="rounded-2xl bg-white px-4 pt-3.5">
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cyan-soft text-cyan">
                    <Package className="h-4 w-4" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-ink">{r.productName}</p>
                    <p className="flex items-center text-xs text-ink-muted">
                      <span className="truncate">{ref}</span>
                      <CopyRef value={ref} label={t("workspace.copyRef")} />
                    </p>
                  </div>
                  <StatusPill tone={TONE[r.status]}>{t(`rfqStatus.${r.status}`)}</StatusPill>
                </div>
                <ol className="mt-3 space-y-2 text-sm">
                  <li className="relative flex items-center gap-2.5 text-ink before:absolute before:start-[6px] before:top-[17px] before:h-3 before:border-s before:border-dashed before:border-slate-300">
                    <span className="h-3 w-3 shrink-0 rounded-full border-[3px] border-cyan-glow bg-cyan" aria-hidden />
                    <span className="truncate">{r.supplierName ?? t("anySupplier")}</span>
                  </li>
                  <li className="flex items-center gap-2.5 text-ink-muted">
                    <MapPin className="h-3 w-3 shrink-0" aria-hidden />
                    <span className="truncate">{r.destination || t("workspace.noDestination")}</span>
                  </li>
                </ol>
                <div className="mt-3 flex items-center justify-between gap-3 text-xs text-ink-muted">
                  <span>{date.format(new Date(r.createdAt))}</span>
                  {r.quoteCount > 0 && (
                    <span className="rounded-full border border-slate-200 px-2.5 py-1 font-medium text-ink">
                      {t("quotesReceived", { count: r.quoteCount })}
                    </span>
                  )}
                </div>
                <Link
                  href={`/rfqs/${r.id}`}
                  className="group mt-3 flex items-center justify-between border-t border-dashed border-slate-200 py-3 text-sm font-medium text-ink transition hover:text-cyan"
                >
                  {t("workspace.viewRequest")}
                  <ChevronRight className="h-4 w-4 transition group-hover:translate-x-0.5 rtl:rotate-180" aria-hidden />
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center rounded-2xl bg-white px-6 py-10 text-center">
          <FileText className="h-6 w-6 text-cyan" aria-hidden />
          <p className="mt-3 text-sm font-semibold text-ink">{t("noRfqsTitle")}</p>
          <p className="mt-1.5 max-w-xs text-sm text-ink-muted">{t("noRfqsBody")}</p>
          <Link href="/products" className="btn-primary mt-5 px-4 py-2 text-sm">
            {t("browseProducts")}
          </Link>
        </div>
      )}
    </DashboardCard>
  );
}
