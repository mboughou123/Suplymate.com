import Image from "next/image";
import { getTranslations } from "next-intl/server";
import type { HomeSupplierLogo } from "@/lib/home-v2-data";
import { c } from "./cx";

export default async function HomeLogoMarquee({ logos }: { logos: HomeSupplierLogo[] }) {
  const t = await getTranslations("homeV2");
  if (logos.length === 0) return null;

  return (
    <section className={c("mq")}>
      <p>{t("marquee")}</p>
      <div className={c("mq-view")}>
        <div className={c("mq-track")}>
          {[...logos, ...logos].map((s, i) => (
            <div key={`${s.id}-${i}`} className={c("mq-item")} aria-hidden={i >= logos.length || undefined}>
              <Image src={s.logoUrl} alt="" width={36} height={36} />
              <span>
                <b>{s.name}</b>
                <small>{s.country}</small>
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
