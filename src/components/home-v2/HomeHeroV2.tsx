"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { c } from "./cx";
import SocialSignIn from "@/components/auth/SocialSignIn";
import MagneticButton from "@/components/fx/MagneticButton";

const ROTATE_MS = 2200;

function RotatingWord({ words }: { words: string[] }) {
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<"" | "out" | "pre">("");

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let swap: ReturnType<typeof setTimeout>;
    let settle: ReturnType<typeof setTimeout>;
    const timer = setInterval(() => {
      setPhase("out");
      swap = setTimeout(() => {
        setIndex((i) => (i + 1) % words.length);
        setPhase("pre");
        settle = setTimeout(() => setPhase(""), 30);
      }, 280);
    }, ROTATE_MS);
    return () => {
      clearInterval(timer);
      clearTimeout(swap);
      clearTimeout(settle);
    };
  }, [words.length]);

  return <span className={c(`rot ${phase}`)}>{words[index]}</span>;
}

export default function HomeHeroV2({
  supplierCount,
  countryCount,
  social,
}: {
  supplierCount: number;
  countryCount: number;
  social: { google: boolean; phone: boolean };
}) {
  const t = useTranslations("homeV2.hero");
  const router = useRouter();
  const [email, setEmail] = useState("");

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const value = email.trim();
    router.push(value ? `/signup?email=${encodeURIComponent(value)}` : "/signup");
  }

  return (
    <section className={c("hero")}>
      <div className={c("wrap")}>
        <span className={c("badge")}>
          <i aria-hidden />
          {t("badge", { count: supplierCount, countries: countryCount })}
        </span>
        <h1>
          {t("titleA")}
          <br />
          {t("titleB")} <RotatingWord words={t.raw("words") as string[]} />
        </h1>
        <p className={c("lead")}>{t("lead")}</p>
        <form className={c("pform")} onSubmit={onSubmit}>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t("emailPlaceholder")}
            aria-label={t("emailLabel")}
            autoComplete="email"
          />
          <MagneticButton>
            <button type="submit" className={c("pillbtn p-acc")}>
              {t("join")}
            </button>
          </MagneticButton>
        </form>
        <SocialSignIn google={social.google} phone={social.phone} layout="row" />
        <p className={c("fine")}>
          {t("haveAccount")} <Link href="/login">{t("login")}</Link>
        </p>
      </div>
    </section>
  );
}
