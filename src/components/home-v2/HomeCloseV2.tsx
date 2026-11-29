import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { c } from "./cx";

export default async function HomeCloseV2() {
  const t = await getTranslations("homeV2.close");

  return (
    <section className={c("close")}>
      <div className={c("wrap rv")}>
        <h2 className={c("t")}>{t("title")}</h2>
        <p className={c("lead")} style={{ margin: "0 auto" }}>
          {t("lead")}
        </p>
        <div className={c("btns")}>
          <Link href="/signup" className={c("pillbtn p-acc")}>
            {t("join")}
          </Link>
          <Link href="/pricing" className={c("pillbtn p-line")}>
            {t("plans")}
          </Link>
        </div>
      </div>
    </section>
  );
}
