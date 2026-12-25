import { getTranslations } from "next-intl/server";

function Panel({ className = "", rows = 0 }: { className?: string; rows?: number }) {
  return (
    <div className={`rounded-3xl bg-[#EEF5FC] p-2 ${className}`}>
      <div className="shimmer mx-3 mb-4 mt-3 h-3.5 w-32 rounded bg-slate-200/70" />
      <div className="space-y-2">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="h-16 rounded-2xl bg-white" />
        ))}
      </div>
    </div>
  );
}

export default async function DashboardLoading() {
  const t = await getTranslations("loading");

  return (
    <div
      className="flex min-h-screen bg-[linear-gradient(160deg,#D6E7F8_0%,#C3DAF2_100%)] text-ink"
      role="status"
      aria-busy="true"
    >
      <span className="sr-only">{t("dashboard")}</span>
      <div className="m-3 hidden w-[68px] shrink-0 rounded-3xl bg-[#EEF5FC] lg:block" aria-hidden />
      <div className="min-w-0 flex-1 px-3 py-4 sm:px-4 lg:pl-1" aria-hidden>
        <div className="shimmer mb-6 h-10 w-56 rounded-xl bg-white/60" />
        <div className="grid gap-3 sm:gap-4 lg:grid-cols-2 xl:grid-cols-3">
          <div className="space-y-3 sm:space-y-4">
            <Panel className="h-[440px]" rows={2} />
            <Panel className="h-52" />
          </div>
          <div className="space-y-3 sm:space-y-4">
            <Panel className="h-60" />
            <Panel className="h-[390px]" rows={4} />
          </div>
          <Panel className="min-h-[420px] lg:col-span-2 xl:col-span-1" />
        </div>
      </div>
    </div>
  );
}
