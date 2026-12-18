"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { ArrowUpRight } from "lucide-react";
import { Link, useRouter } from "@/i18n/navigation";
import SuppliersClient from "@/app/[locale]/suppliers/SuppliersClient";
import type { ListingSupplier } from "@/lib/supplier-listing";
import { c } from "./cx";
import SocialSignIn from "@/components/auth/SocialSignIn";
import MagneticButton from "@/components/fx/MagneticButton";

type Listing = {
  suppliers: ListingSupplier[];
  providerLogos: Record<string, string>;
  providerPhotos: Record<string, string[]>;
};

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

function SupplierDirectory() {
  const t = useTranslations("homeV2.hero");
  const [listing, setListing] = useState<Listing | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/suppliers/listing")
      .then((r) => (r.ok ? (r.json() as Promise<Listing>) : Promise.reject(new Error(String(r.status)))))
      .then((data) => {
        if (!cancelled) setListing(data);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className={c("frame")}>
      <div className={c("sd-head")}>
        <span className={c("sd-live")}>
          <i aria-hidden />
          <b>{t("dirTitle")}</b>
          <span className={c("sd-note")}>{t("dirLive")}</span>
        </span>
        <Link href="/suppliers" className={c("tlink")}>
          {t("openFull")}
          <ArrowUpRight aria-hidden />
        </Link>
      </div>
      <div className={c("sd-scroll")}>
        {listing ? (
          <SuppliersClient
            embedded
            initialSuppliers={listing.suppliers}
            providerLogos={listing.providerLogos}
            providerPhotos={listing.providerPhotos}
          />
        ) : failed ? (
          <p className="py-16 text-center text-sm text-ink-muted">{t("dirError")}</p>
        ) : (
          <div className={c("sd-load")} aria-busy="true">
            <i />
            <i />
            <i />
          </div>
        )}
      </div>
    </div>
  );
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

        <div className={c("stagebox rv")} id="search">
          <SupplierDirectory />
        </div>
      </div>
    </section>
  );
}
