import { getTranslations } from "next-intl/server";
import { mapPosition } from "@/data/country-coords";
import DashboardCard from "./DashboardCard";

type Props = { countries: { name: string; label: string; count: number }[]; own: boolean };

/** Where suppliers are: the buyer's own, or the whole directory until they have some. */
export default async function SupplierMap({ countries, own }: Props) {
  const t = await getTranslations("dashboard.workspace");
  const max = Math.max(1, ...countries.map((c) => c.count));

  return (
    <DashboardCard title={t("map")} description={own ? t("mapYours") : t("mapAll")} action={{ label: t("viewDetails"), href: "/suppliers" }}>
      <div className="relative overflow-hidden rounded-2xl bg-[#CFE4F7]" style={{ aspectRatio: "1000 / 383" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/dashboard/world-map.svg" alt="" className="absolute inset-0 h-full w-full" />
        <ul>
          {countries.map((c) => {
            const at = mapPosition(c.name);
            if (!at) return null;
            const size = 7 + 9 * Math.sqrt(c.count / max);
            return (
              <li
                key={c.name}
                title={`${c.label}: ${c.count}`}
                className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-cyan shadow-sm"
                style={{ left: `${at.left}%`, top: `${at.top}%`, width: size, height: size }}
              >
                <span className="sr-only">{`${c.label}: ${c.count}`}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </DashboardCard>
  );
}
