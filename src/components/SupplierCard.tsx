"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import {
  BadgeCheck,
  Star,
  MapPin,
  Clock,
  Truck,
  RotateCcw,
  Package,
  Users,
  Building2,
  Award,
} from "lucide-react";
import type { ListingSupplier } from "@/lib/supplier-listing";
import { toDisplaySupplier } from "@/lib/supplier-display";
import ContactSupplierButton from "@/components/chat/ContactSupplierButton";
import FavoriteButton from "@/components/chat/FavoriteButton";
import SupplierCardContact from "@/components/supplier-contact/SupplierCardContact";
import ImageWithFallback from "@/components/ImageWithFallback";
import SupplierLogo from "@/components/SupplierLogo";
import {
  getSupplierFallbackImage,
  GENERIC_SUPPLIER_PLACEHOLDER,
} from "@/lib/image-fallback";
import { CARD_IMAGE_QUALITY, CARD_IMAGE_SIZES } from "@/lib/image-sizes";

type SupplierCardProps = {
  supplier: ListingSupplier;
  /** First visible card — LCP candidate on phones. */
  priority?: boolean;
  /** Hide stats that `toDisplaySupplier` fills with seeded placeholders when the source has none. */
  hideGeneratedStats?: boolean;
};

function Metric({
  icon: Icon,
  value,
  label,
}: {
  icon: typeof Clock;
  value: string;
  label: string;
}) {
  return (
    <div className="flex flex-col items-center rounded-lg bg-slate-50 px-2 py-2.5 text-center">
      <Icon className="mb-1 h-4 w-4 text-cyan" aria-hidden />
      <span className="text-sm font-bold text-ink">{value}</span>
      <span className="text-[10px] leading-tight text-ink-dim">{label}</span>
    </div>
  );
}

export default function SupplierCard({ supplier, priority = false, hideGeneratedStats = false }: SupplierCardProps) {
  const t = useTranslations("suppliers");
  const tCommon = useTranslations("common");
  const s = toDisplaySupplier(supplier);
  const hasRating = !hideGeneratedStats || (supplier.googleRating ?? supplier.rating) !== undefined;
  const hasReviews = !hideGeneratedStats || (supplier.googleReviews ?? supplier.reviewCount) !== undefined;
  const hasYears = !hideGeneratedStats || supplier.yearsInBusiness !== undefined;
  const hasStaff = !hideGeneratedStats || supplier.employees !== undefined;

  return (
    <article className="glass-card glass-hover flex flex-col overflow-hidden p-0">
      {/* Banner + logo + company image */}
      <div
        className="relative h-24 overflow-hidden"
        style={{ backgroundImage: s.bannerGradient }}
      >
        <ImageWithFallback
          src={s.imageUrl}
          fallbackSrc={getSupplierFallbackImage(supplier.category ?? supplier.industry, s.name)}
          placeholderSrc={GENERIC_SUPPLIER_PLACEHOLDER}
          alt={`${s.name} facility`}
          sizes={CARD_IMAGE_SIZES.supplierBanner}
          quality={CARD_IMAGE_QUALITY}
          loading={priority ? "eager" : "lazy"}
          className="absolute inset-0 h-full w-full object-cover"
        />
        {s.verified && (
          <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-emerald-700 shadow-sm">
            <BadgeCheck className="h-3.5 w-3.5" aria-hidden />
            {tCommon("verified")}
          </span>
        )}
        {!s.verified && supplier.businessType === "Distributor" && (
          <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-ink-muted shadow-sm">
            <Building2 className="h-3.5 w-3.5" aria-hidden />
            {t("distributor")}
          </span>
        )}
        <FavoriteButton
          supplierId={s.id}
          supplierName={s.name}
          className="absolute left-[5.5rem] top-3"
        />
        <SupplierLogo
          logoUrl={s.logoUrl}
          initials={s.logoText}
          gradient={s.logoGradient}
          name={s.name}
          className="absolute -bottom-7 left-5 h-16 w-16 rounded-2xl text-xl font-extrabold shadow-cardHover ring-4 ring-white"
        />
      </div>

      <div className="flex flex-1 flex-col gap-4 px-5 pb-5 pt-9">
        {/* Identity */}
        <div>
          <h3 className="text-base font-bold leading-tight text-ink">{s.name}</h3>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
            <span className="inline-flex items-center gap-1 text-ink-muted">
              <span aria-hidden>{s.flag}</span>
              {s.country}
            </span>
            {hasRating && (
              <span
                className="inline-flex items-center gap-1 font-semibold text-ink"
                aria-label={tCommon("starsRating", { rating: s.rating.toFixed(1) })}
              >
                <Star className="h-3.5 w-3.5 fill-mustard text-mustard" aria-hidden />
                {s.rating.toFixed(1)}/5
              </span>
            )}
            {hasReviews && <span className="text-ink-dim">({s.reviewCount} reviews)</span>}
          </div>

          {/* Tags */}
          <div className="mt-2.5 flex flex-wrap gap-1.5 text-[11px]">
            <span className="rounded-md bg-cyan/10 px-2 py-0.5 font-semibold text-cyan">
              {s.categoryLabel}
            </span>
            <span
              className="inline-flex items-center gap-1 rounded-md bg-mustard/15 px-2 py-0.5 font-semibold text-cyan"
              title="Suplymate supplier score"
            >
              <Award className="h-3 w-3" aria-hidden />
              {s.score}/100
            </span>
            {hasYears && (
              <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-ink-muted">
                <Building2 className="h-3 w-3" aria-hidden />
                {s.yearsInBusiness} yrs
              </span>
            )}
            {hasStaff && (
              <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-ink-muted">
                <Users className="h-3 w-3" aria-hidden />
                {s.employees} staff
              </span>
            )}
            <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-ink-muted">
              <MapPin className="h-3 w-3" aria-hidden />
              {s.location}
            </span>
          </div>
        </div>

        {/* Marketplace metrics */}
        {!hideGeneratedStats && (
          <div className="grid grid-cols-3 gap-2">
            <Metric
              icon={Truck}
              value={`${s.onTimeDelivery}%`}
              label="On-time delivery"
            />
            <Metric icon={Clock} value={s.responseTime} label="Response time" />
            <Metric
              icon={RotateCcw}
              value={`${s.reorderRate}%`}
              label="Reorder rate"
            />
          </div>
        )}

        {/* Featured products */}
        <div>
          <p className="mb-1.5 text-xs font-semibold text-ink-dim">
            Featured products
          </p>
          <div className="grid grid-cols-3 gap-2">
            {s.products.map((p, i) => {
              const tile = (
                <>
                  <div
                    className="relative mb-1.5 flex h-14 items-center justify-center overflow-hidden rounded-md"
                    style={{ backgroundImage: p.gradient }}
                  >
                    {p.image ? (
                      <ImageWithFallback
                        src={p.image}
                        alt={p.name}
                        sizes={CARD_IMAGE_SIZES.productThumb}
                        quality={CARD_IMAGE_QUALITY}
                        className="absolute inset-0 h-full w-full object-cover"
                      />
                    ) : (
                      <Package className="h-5 w-5 text-cyan" aria-hidden />
                    )}
                  </div>
                  <p className="truncate text-[11px] font-semibold text-ink" title={p.name}>
                    {p.name}
                  </p>
                  {p.isReal ? (
                    <p className="text-[10px] font-semibold text-cyan">{t("viewProduct")}</p>
                  ) : (
                    <>
                      <p className="text-[11px] font-bold text-cyan">{p.price}</p>
                      <p className="text-[10px] text-ink-dim">{tCommon("moq", { value: p.moq })}</p>
                    </>
                  )}
                </>
              );
              const cls = "rounded-lg border border-slate-200 p-1.5";
              return p.href ? (
                <Link key={i} href={p.href} className={`${cls} transition hover:border-cyan/40`}>
                  {tile}
                </Link>
              ) : (
                <div key={i} className={cls}>
                  {tile}
                </div>
              );
            })}
          </div>
        </div>

        {/* Actions */}
        <div className="mt-auto flex gap-2 pt-1">
          <Link
            href={`/supplier/${s.id}`}
            className="btn-secondary flex-1 justify-center"
          >
            {t("viewProfile")}
          </Link>
          <ContactSupplierButton
            supplierId={s.id}
            supplierName={s.name}
            label={t("contactSupplier")}
            className="btn-primary inline-flex flex-1 items-center justify-center gap-1.5"
          />
        </div>
        <SupplierCardContact supplierId={s.id} supplierName={s.name} />
        {s.sourceUrl && (
          <a
            href={s.sourceUrl}
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="text-center text-[10px] text-ink-dim hover:text-cyan"
          >
            Source: public business listing
          </a>
        )}
      </div>
    </article>
  );
}
