"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Award, Building2, Cable, Cog, Cylinder, Layers, MapPin, Package, type LucideIcon } from "lucide-react";
import { Link } from "@/i18n/navigation";
import SupplierContactDetails from "@/components/supplier-contact/SupplierContactDetails";
import type { FinderCategory } from "@/lib/supplier-finder-data";
import { c } from "./cx";
import { useScrollSteps, useStageFocus } from "./stage";

const ICONS: Record<string, LucideIcon> = {
  "Cables & Electrical": Cable,
  "Steel & Metals": Layers,
  "Tubes & Pipes": Cylinder,
  Construction: Building2,
  "Industrial Parts": Cog,
  Packaging: Package,
};

/** Interactive walk from category to supplier, contact and certifications, on real listings. */
export default function HomeSupplierFinder({
  categories,
  supplierCount,
  countryCount,
}: {
  categories: FinderCategory[];
  supplierCount: number;
  countryCount: number;
}) {
  const t = useTranslations("homeV2.finder");
  const lines = t.raw("lines") as string[];
  const steps = t.raw("steps") as string[];

  const secRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const nf = useRef<HTMLDivElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const cursor = useRef<HTMLDivElement>(null);
  const [categoryIndex, setCategoryIndex] = useState(0);
  const [supplierIndex, setSupplierIndex] = useState(0);
  const { step, jump } = useScrollSteps(secRef, stickyRef, lines.length);
  // The contact lookup is a request, so wait until a visitor gets this far.
  const [reached, setReached] = useState(false);
  useEffect(() => {
    if (step > 0) setReached(true);
  }, [step]);
  useStageFocus(step, { nf, view, canvas, ring, cursor }, undefined, `${categoryIndex}:${supplierIndex}`);

  const category = categories[categoryIndex];
  const supplier = category?.suppliers[supplierIndex];
  if (!category || !supplier) return null;

  return (
    <section className={c("nw finder")} id="find-supplier" ref={secRef}>
      <div className={c("nw-sticky")} ref={stickyRef}>
        <div className={c("nw-copy")}>
          <span className={c("eyebrow")}>{t("eyebrow")}</span>
          <div className={c("nw-lines")} aria-live="polite">
            {lines.map((line, i) => (
              <p key={line} className={c(i === step ? "on" : "")} aria-hidden={i !== step}>
                {line}
              </p>
            ))}
          </div>
          <div className={c("nw-dots")}>
            {lines.map((line, i) => (
              <button key={line} type="button" className={c(i <= step ? "on" : "")} aria-label={t("step", { n: i + 1 })} onClick={() => jump(i)} />
            ))}
          </div>
          <div className={c("nw-cta")}>
            <Link href="/suppliers" className={c("pillbtn p-ink")}>
              {t("cta")}
            </Link>
            <span>{t("ctaNote", { count: supplierCount, countries: countryCount })}</span>
          </div>
        </div>
        <div className={c("nw-stage")}>
          <div className={c("nf")} ref={nf}>
            <div className={c("nf-top")}>
              <div className={c("nf-bar")}>
                <b>
                  Suply<span>mate</span> {t("title")}
                </b>
                <Link href="/suppliers" className={c("s")}>
                  {t("search", { count: supplierCount })}
                </Link>
              </div>
              <div className={c("nf-filters")}>
                {steps.map((label, i) => (
                  <button key={label} type="button" className={c(i === step ? "on" : "")} aria-pressed={i === step} onClick={() => jump(i)}>
                    {i + 1}. {label}
                  </button>
                ))}
              </div>
            </div>
            <div className={c("nf-view")} ref={view}>
              <div className={c("nf-canvas")} ref={canvas}>
                <div className={c("nf-col l")} data-col="l">
                  <div className={c("box")} data-t="0">
                    <h5>{t("categories")}</h5>
                    {categories.map((item, i) => {
                      const Icon = ICONS[item.name] ?? Package;
                      const on = i === categoryIndex;
                      return (
                        <button
                          key={item.name}
                          type="button"
                          className={c(`pick ${on ? "on" : ""}`)}
                          aria-pressed={on}
                          onClick={() => {
                            setCategoryIndex(i);
                            setSupplierIndex(0);
                            jump(1);
                          }}
                        >
                          <Icon aria-hidden />
                          <span>
                            <b>{item.name}</b>
                            <small>{t("count", { count: item.count })}</small>
                          </span>
                          {on && <i data-cursor-at="" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className={c("nf-col c")} data-col="c">
                  <div className={c("box")} data-t="1">
                    <h5>{t("certified", { category: category.name })}</h5>
                    {category.suppliers.map((item, i) => {
                      const on = i === supplierIndex;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          className={c(`pick sup ${on ? "on" : ""}`)}
                          aria-pressed={on}
                          onClick={() => {
                            setSupplierIndex(i);
                            jump(2);
                          }}
                        >
                          <img src={item.logoUrl} alt="" width={48} height={48} loading="lazy" />
                          <span>
                            <b>{item.name}</b>
                            <small>
                              <MapPin aria-hidden /> {item.location}
                            </small>
                            <span className={c("tags")}>
                              {item.verified && <span className={c("chip c-ok")}>{t("listed")}</span>}
                              {item.products.map((product) => (
                                <span key={product} className={c("chip c-grey")}>
                                  {product}
                                </span>
                              ))}
                            </span>
                          </span>
                          <em {...(on ? { "data-cursor-at": "" } : {})}>{on ? t("selected") : t("select")}</em>
                        </button>
                      );
                    })}
                    <Link href={`/suppliers?category=${encodeURIComponent(category.name)}`} className={c("all")}>
                      {t("seeAll", { count: category.count })}
                    </Link>
                  </div>
                </div>
                <div className={c("nf-col r")} data-col="r">
                  <div className={c("box")} data-t="2">
                    <div className={c("who")}>
                      <img src={supplier.logoUrl} alt="" width={44} height={44} loading="lazy" />
                      <div>
                        <b>{supplier.name}</b>
                        <Link href={`/supplier/${supplier.id}`}>{t("profile")}</Link>
                      </div>
                    </div>
                    {reached && <SupplierContactDetails supplierId={supplier.id} supplierName={supplier.name} />}
                  </div>
                  <div className={c("box")} data-t="3">
                    <h5>{t("certs")}</h5>
                    <ul className={c("certs")}>
                      {supplier.certs.map((cert, i) => (
                        <li key={cert.name}>
                          <Award aria-hidden />
                          <b {...(i === 0 ? { "data-cursor-at": "" } : {})}>{cert.name}</b>
                          {cert.imageUrl && (
                            <a href={cert.imageUrl} target="_blank" rel="noreferrer">
                              {t("viewCert")}
                            </a>
                          )}
                        </li>
                      ))}
                    </ul>
                    <small>{t("certsNote")}</small>
                  </div>
                </div>
              </div>
            </div>
            <div className={c("ring")} ref={ring} aria-hidden />
            <div className={c("cursor")} ref={cursor} aria-hidden>
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none">
                <path d="M5 3l14 6.2-6.1 2.1L10 18z" fill="#fff" stroke="#0D3349" strokeWidth="1.4" strokeLinejoin="round" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
