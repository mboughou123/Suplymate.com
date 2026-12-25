import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { DashboardStats } from "./types";

export default async function StatStrip({ stats }: { stats: DashboardStats }) {
  const t = await getTranslations("dashboard");
  const items = [
    { label: t("kpiOpenRfqs"), value: stats.openRfqCount, href: "/rfqs" },
    { label: t("kpiSavedSuppliers"), value: stats.favoriteCount, href: "/saved" },
    { label: t("kpiPriceAlerts"), value: stats.alertCount, href: "/materials" },
    { label: t("kpiUnread"), value: stats.unreadNotifications, href: "/notifications" },
  ];
  return (
    <ul aria-label={t("kpiSectionLabel")} className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
      {items.map((i) => (
        <li key={i.href}>
          <Link href={i.href} className="flex h-full items-center justify-between gap-3 rounded-2xl bg-[#EEF5FC] px-4 py-3 text-sm text-ink-muted transition hover:bg-white">
            {i.label}
            <span className="font-display text-lg font-semibold tabular-nums text-ink" title={i.value === null ? t("unavailable") : undefined}>
              {i.value ?? "—"}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
