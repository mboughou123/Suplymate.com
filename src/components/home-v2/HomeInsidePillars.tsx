"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { HomeSupplierShowcase } from "@/lib/home-v2-data";
import type { HomeProductItem } from "@/lib/home-products";
import { c } from "./cx";
import { ExampleLogo } from "./ExampleLogos";

const SLIDE_MS = 3800;
const GALLERY_ITEMS = 4;

/** `av` is the example company logo id (see ExampleLogos). */
type Post = { av: string; who: string; type: "request" | "offer" | "discussion"; text: string };

const POST_STYLE: Record<Post["type"], { ty: string }> = {
  request: { ty: "ty req" },
  offer: { ty: "ty off" },
  discussion: { ty: "ty dis" },
};

function SupplierSlides({ slides }: { slides: HomeSupplierShowcase[] }) {
  const t = useTranslations("homeV2.inside");
  const [index, setIndex] = useState(0);
  const [tick, setTick] = useState(0);

  const go = useCallback(
    (delta: number) => {
      setIndex((i) => (i + delta + slides.length) % slides.length);
      setTick((n) => n + 1);
    },
    [slides.length],
  );

  useEffect(() => {
    if (slides.length < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % slides.length), SLIDE_MS);
    return () => clearInterval(timer);
  }, [slides.length, tick]);

  const current = slides[index];
  if (!current) return <div className={c("pl-vis")} />;

  return (
    <div className={c("pl-vis slides")}>
      {slides.map((s, i) => (
        <Image
          key={s.id}
          src={s.imageUrl}
          alt={s.name}
          fill
          sizes="(max-width: 820px) 100vw, 380px"
          className={c(i === index ? "on" : "")}
        />
      ))}
      <Link href={`/supplier/${current.id}`} className={c("sl-cap")}>
        <Image src={current.logoUrl} alt="" width={30} height={30} />
        <span>
          <b>{current.name}</b>
          <small>{current.location}</small>
        </span>
      </Link>
      {slides.length > 1 && (
        <div className={c("sl-nav")}>
          <button type="button" onClick={() => go(-1)} aria-label={t("prev")}>
            <ChevronLeft aria-hidden />
          </button>
          <button type="button" onClick={() => go(1)} aria-label={t("next")}>
            <ChevronRight aria-hidden />
          </button>
        </div>
      )}
    </div>
  );
}

function ProductGallery({ products }: { products: HomeProductItem[] }) {
  const [index, setIndex] = useState(0);
  const current = products[index];
  if (!current) return <div className={c("pl-vis warm")} />;

  return (
    <div className={c("pl-vis warm")}>
      <div className={c("pgal")}>
        <Link href={`/products/${current.id}`} className={c("pgal-main")}>
          <Image src={current.image} alt={current.name} fill sizes="(max-width: 820px) 80vw, 300px" />
          <div>
            <b>{current.name}</b>
            <small>
              {current.supplierName}
              {current.supplierCountry ? `, ${current.supplierCountry}` : ""}
            </small>
          </div>
        </Link>
        <div className={c("pgal-th")}>
          {products.map((p, i) => (
            <button
              key={p.id}
              type="button"
              className={c(i === index ? "on" : "")}
              aria-label={p.name}
              aria-pressed={i === index}
              onClick={() => setIndex(i)}
            >
              <Image src={p.image} alt="" width={84} height={56} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function HomeInsidePillars({
  showcase,
  products,
  countryCount,
}: {
  showcase: HomeSupplierShowcase[];
  products: HomeProductItem[];
  countryCount: number;
}) {
  const t = useTranslations("homeV2.inside");
  const types = useTranslations("homeV2.types");
  const posts = t.raw("posts") as Post[];
  const gallery = products.filter((p) => p.image.startsWith("/")).slice(0, GALLERY_ITEMS);

  return (
    <section className={c("sec grey")} id="inside">
      <div className={c("wrap")}>
        <div className={c("head center rv")}>
          <span className={c("eyebrow")}>{t("eyebrow")}</span>
          <h2 className={c("t")}>{t("title")}</h2>
          <p className={c("lead")}>{t("lead")}</p>
        </div>
        <div className={c("pillars")}>
          <article className={c("pl rv")}>
            <SupplierSlides slides={showcase} />
            <div className={c("pl-body")}>
              <h3 className={c("t")}>{t("suppliersTitle")}</h3>
              <p>{t("suppliersBody", { countries: countryCount })}</p>
              <Link className={c("tlink")} href="/suppliers">
                {t("suppliersLink")} <ArrowRight aria-hidden />
              </Link>
            </div>
          </article>
          <article className={c("pl rv d1")}>
            <ProductGallery products={gallery} />
            <div className={c("pl-body")}>
              <h3 className={c("t")}>{t("productsTitle")}</h3>
              <p>{t("productsBody")}</p>
              <Link className={c("tlink")} href="/products">
                {t("productsLink")} <ArrowRight aria-hidden />
              </Link>
            </div>
          </article>
          <article className={c("pl rv d2")}>
            <div className={c("pl-vis cool")}>
              <div className={c("pposts")}>
                {posts.map((p) => (
                  <div key={p.text} className={c("mini")}>
                    <div className={c("mini-h")}>
                      <ExampleLogo id={p.av} />
                      <b>{p.who}</b>
                      <span className={c(POST_STYLE[p.type].ty)}>{types(p.type)}</span>
                    </div>
                    <p>{p.text}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className={c("pl-body")}>
              <h3 className={c("t")}>
                {t("networkTitle")} <span className={c("chip c-soon")}>{t("soon")}</span>
              </h3>
              <p>{t("networkBody")}</p>
              <a className={c("tlink")} href="#network">
                {t("networkLink")} <ArrowRight aria-hidden />
              </a>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
