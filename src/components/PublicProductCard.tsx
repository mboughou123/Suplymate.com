"use client";

import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { BadgeCheck, MapPin, Truck, ArrowRight, ArrowUpRight, PackageCheck } from "lucide-react";
import ImageWithFallback from "@/components/ImageWithFallback";
import ContactSupplierButton from "@/components/chat/ContactSupplierButton";
import { getProductFallbackImage } from "@/lib/image-fallback";
import type { PublicProductCard as PublicProduct } from "@/lib/public-products";
import { CARD_IMAGE_QUALITY, CARD_IMAGE_SIZES } from "@/lib/image-sizes";
import AiIllustrationBadge from "@/components/AiIllustrationBadge";
import { aiAltText } from "@/lib/image-attribution";

type Props = { data: PublicProduct; priority?: boolean };

export default function PublicProductCard({ data: d, priority = false }: Props) {
  const t = useTranslations("products");
  const tc = useTranslations("common");

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card transition-[border-color,box-shadow] duration-300 hover:border-cyan/40 hover:shadow-cardHover">
      <Link href={`/products/${d.id}`} className="relative block">
        <div className="relative flex h-40 sm:h-44 items-center justify-center overflow-hidden bg-slate-100">
          <ImageWithFallback
            src={d.imageUrl}
            fallbackSrc={getProductFallbackImage(d.name, d.category)}
            alt={d.aiGenerated ? aiAltText(d.name) : d.name}
            sizes={CARD_IMAGE_SIZES.productCard}
            quality={CARD_IMAGE_QUALITY}
            loading={priority ? "eager" : "lazy"}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          {d.aiGenerated && (
            <span className="absolute bottom-3 left-3">
              <AiIllustrationBadge />
            </span>
          )}
          {d.verified && (
            <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-emerald-700 shadow-sm">
              <BadgeCheck className="h-3.5 w-3.5" aria-hidden />
              {tc("verified")}
            </span>
          )}
          <span className="absolute right-3 top-3 rounded-md bg-black/35 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur">
            {d.category}
          </span>
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <Link href={`/products/${d.id}`}>
          <h2 className="line-clamp-2 text-base font-semibold text-ink transition-colors group-hover:text-cyan">
            {d.name}
          </h2>
        </Link>

        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-muted">
          {d.supplierVisible && d.supplierId ? (
            <Link
              href={`/supplier/${d.supplierId}`}
              className="inline-flex items-center gap-1 hover:text-cyan"
            >
              <MapPin className="h-3 w-3 text-cyan" aria-hidden />
              {d.supplierName}
            </Link>
          ) : (
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3 w-3 text-cyan" aria-hidden />
              {d.supplierName}
            </span>
          )}
          {d.supplierCountry && (
            <span className="text-ink-dim">{d.supplierCountry}</span>
          )}
        </div>

        <div className="mt-3 rounded-xl bg-slate-50 px-3 py-2.5">
          {d.priceLabel ? (
            <>
              <p className="text-[11px] font-medium uppercase tracking-wide text-ink-dim">
                {t("price")}
              </p>
              <p className="text-lg font-bold text-cyan">{d.priceLabel}</p>
            </>
          ) : (
            <p className="text-sm font-semibold text-ink-muted">
              {tc("contactForPricing")}
            </p>
          )}
        </div>

        {(d.moq || d.shippingTime) && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
            {d.moq && (
              <span className="inline-flex items-center gap-1">
                <PackageCheck className="h-3.5 w-3.5 text-teal" aria-hidden />
                {t("moqLabel")}: <span className="font-semibold text-ink">{d.moq}</span>
              </span>
            )}
            {d.shippingTime && (
              <span className="inline-flex items-center gap-1">
                <Truck className="h-3.5 w-3.5 text-teal" aria-hidden />
                {d.shippingTime}
              </span>
            )}
          </div>
        )}

        <div className="mt-4 flex flex-col gap-2 pt-1">
          <div className="flex gap-2">
            <Link
              href={`/products/${d.id}`}
              className="group/btn inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-ink transition-all duration-300 hover:border-cyan/50 hover:bg-cyan/5 hover:text-cyan"
            >
              {t("viewProduct")}
              <ArrowRight
                className="h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-0.5"
                aria-hidden
              />
            </Link>
            <ContactSupplierButton
              supplierId={d.supplierId}
              supplierName={d.supplierName}
              label={t("requestQuote")}
              productName={d.name}
              productId={d.id}
              className="btn-primary inline-flex flex-1 items-center justify-center gap-1.5 px-3 py-2.5 text-sm"
            />
          </div>
          {d.supplierVisible && d.supplierId && (
            <Link
              href={`/supplier/${d.supplierId}`}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-cyan/40 bg-cyan/5 px-3 py-2.5 text-sm font-semibold text-cyan transition sm:py-2 hover:bg-cyan/10"
            >
              {t("viewSupplier")}
              <ArrowUpRight className="h-4 w-4" aria-hidden />
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
