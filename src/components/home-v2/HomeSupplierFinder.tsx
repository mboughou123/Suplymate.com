"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Award, Building2, Cable, Cog, Cylinder, Layers, MapPin, Package, type LucideIcon } from "lucide-react";
import { Link } from "@/i18n/navigation";
import SupplierContactDetails from "@/components/supplier-contact/SupplierContactDetails";
import { useViewerEntitlements } from "@/lib/entitlements-client";
import type { FinderCategory, FinderSupplier } from "@/lib/supplier-finder-data";
import { c } from "./cx";

const ICONS: Record<string, LucideIcon> = {
  "Cables & Electrical": Cable,
  "Steel & Metals": Layers,
  "Tubes & Pipes": Cylinder,
  Construction: Building2,
  "Industrial Parts": Cog,
  Packaging: Package,
};

/** Pick a category, open a supplier, see contact details and certifications, on real listings. */
export default function HomeSupplierFinder({
  categories,
  supplierCount,
  countryCount,
}: {
  /** `name` is the stored category, `label` what the visitor reads. */
  categories: (FinderCategory & { label: string })[];
  supplierCount: number;
  countryCount: number;
}) {
  const t = useTranslations("homeV2.finder");
  const [categoryIndex, setCategoryIndex] = useState(0);
  const [openIndex, setOpenIndex] = useState(0);
  const category = categories[categoryIndex];
  if (!category) return null;

  return (
    <section className={c("find")} id="find-supplier">
      <div className={c("wrap")}>
        <div className={c("find-head")}>
          <span className={c("eyebrow")}>{t("eyebrow")}</span>
          <h2 className={c("t")}>{t("title")}</h2>
          <p>{t("sub")}</p>
        </div>

        <div className={c("find-cats")} role="group" aria-label={t("categories")}>
          {categories.map((item, i) => {
            const Icon = ICONS[item.name] ?? Package;
            return (
              <button
                key={item.name}
                type="button"
                className={c(i === categoryIndex ? "on" : "")}
                aria-pressed={i === categoryIndex}
                onClick={() => {
                  setCategoryIndex(i);
                  setOpenIndex(0);
                }}
              >
                <Icon aria-hidden />
                <b>{item.label}</b>
                <small>{t("count", { count: item.count })}</small>
              </button>
            );
          })}
        </div>

        <div className={c("find-row")}>
          {category.suppliers.map((supplier, i) => (
            <SupplierFold key={supplier.id} supplier={supplier} open={i === openIndex} onOpen={() => setOpenIndex(i)} />
          ))}
        </div>

        <div className={c("find-foot")}>
          <Link href={`/suppliers?category=${encodeURIComponent(category.name)}`} className={c("pillbtn p-ink")}>
            {t("seeAll", { count: category.count })}
          </Link>
          <Link href="/suppliers">{t("cta")}</Link>
          <span>{t("ctaNote", { count: supplierCount, countries: countryCount })}</span>
        </div>
      </div>
    </section>
  );
}

function SupplierFold({ supplier, open, onOpen }: { supplier: FinderSupplier; open: boolean; onOpen: () => void }) {
  const t = useTranslations("homeV2.finder");
  const paid = useViewerEntitlements()?.directSupplierContact;

  return (
    <article className={c(`fold ${open ? "on" : ""}`)}>
      <div className={c("fold-ph")}>
        <img src={supplier.imageUrl} alt="" loading="lazy" />
        {open ? (
          <div className={c("fold-id")}>
            <img className={c("fold-logo")} src={supplier.logoUrl} alt="" width={56} height={56} loading="lazy" />
            <h3>
              <bdi>{supplier.name}</bdi>
            </h3>
            <p>
              <MapPin aria-hidden /> {supplier.location}
            </p>
            <ul>
              {supplier.products.map((product) => (
                <li key={product}>{product}</li>
              ))}
            </ul>
          </div>
        ) : (
          <button type="button" className={c("fold-open")} onClick={onOpen} aria-label={t("open", { name: supplier.name })}>
            <span dir="ltr">{supplier.name}</span>
            <img className={c("fold-logo")} src={supplier.logoUrl} alt="" width={56} height={56} loading="lazy" />
          </button>
        )}
      </div>
      {open && (
        <div className={c("fold-info")}>
          <div className={c("fold-top")}>
            {supplier.verified && <span className={c("chip c-ok")}>{t("listed")}</span>}
            {supplier.contact && !paid && <span className={c("chip c-soon")}>{t("freeExample")}</span>}
            <Link href={`/supplier/${supplier.id}`}>{t("profile")}</Link>
          </div>
          <SupplierContactDetails supplierId={supplier.id} supplierName={supplier.name} published={supplier.contact} />
          <div className={c("fold-certs")}>
            <h4>{t("certs")}</h4>
            <ul>
              {supplier.certs.map((cert) => (
                <li key={cert.name}>
                  {cert.imageUrl ? (
                    <a href={cert.imageUrl} target="_blank" rel="noreferrer" title={t("viewCert")}>
                      <Award aria-hidden /> {cert.name}
                    </a>
                  ) : (
                    <span>
                      <Award aria-hidden /> {cert.name}
                    </span>
                  )}
                </li>
              ))}
            </ul>
            <small>{t("certsNote")}</small>
          </div>
        </div>
      )}
    </article>
  );
}
