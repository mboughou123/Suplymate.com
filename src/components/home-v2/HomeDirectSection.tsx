import { getTranslations } from "next-intl/server";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { c } from "./cx";

type Item = { title: string; chip?: string; body: string };

const CHIP_CLASS = ["chip c-grey", "chip c-ok"];

export default async function HomeDirectSection() {
  const t = await getTranslations("homeV2.direct");
  const items = t.raw("items") as Item[];

  return (
    <section className={c("sec edit")}>
      <div className={c("wrap")}>
        <h2 className={c("t rv")}>
          {t("title")} <i>{t("titleAccent")}</i>
        </h2>
        <p className={c("lead rv")}>{t("lead")}</p>
        <div className={c("mani")}>
          {items.map((item, i) => (
            <div key={item.title} className={c(`rv ${["", "d1", "d2"][i] ?? ""}`)}>
              <span className={c("num")}>{String(i + 1).padStart(2, "0")}</span>
              <h3 className={c("t")}>
                {item.title} {item.chip && <span className={c(CHIP_CLASS[i] ?? "chip c-grey")}>{item.chip}</span>}
              </h3>
              <p>{item.body}</p>
            </div>
          ))}
        </div>
        <Link className={c("tlink")} href="/supplier-verification-policy">
          {t("link")} <ArrowRight aria-hidden />
        </Link>
      </div>
    </section>
  );
}
