import type { Metadata } from "next";
import type { Locale } from "@/i18n/routing";
import { buildPageAlternates } from "@/lib/locale-metadata";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getSuppliersFromDb } from "@/lib/data-service";
import { getPublishedProviderLogos, getPublishedProviderPhotos } from "@/lib/media-store";
import { publicSupplierStats } from "@/lib/sourced-facts";
import { toListingSupplier } from "@/lib/supplier-listing";
import { directoryFilters } from "@/lib/category-filters";
import SuppliersClient from "./SuppliersClient";

// Static + ISR: the directory is read-mostly (admin approvals land within the
// revalidation window) and the slim listing is filtered client-side.
export const revalidate = 3600;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });
  return {
    title: t("suppliersTitle"),
    description: t("suppliersDescription"),
    alternates: buildPageAlternates(locale as Locale, "/suppliers"),
  };
}

export default async function SuppliersPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, allSuppliers, providerLogos, providerPhotos] = await Promise.all([
    getTranslations("suppliers"),
    getSuppliersFromDb(),
    getPublishedProviderLogos(),
    getPublishedProviderPhotos(),
  ]);
  const suppliers = allSuppliers.map(toListingSupplier);
  // Same helper the homepage hero uses, over the same listed directory.
  const network = publicSupplierStats(allSuppliers);
  const countryCount = network.countryCount;
  const verifiedCount = network.verifiedCount;

  return (
    <div className="bg-transparent min-h-screen">
      <div className="bg-gradient-to-br from-navy-dark to-navy py-8 text-white sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-cyan-glow">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            {t("badge")}
          </span>
          <h1 className="mt-3 font-display text-3xl font-bold sm:text-4xl">
            {t("pageTitle")}
          </h1>
          <p className="mt-3 max-w-2xl text-white/75">
            {t("pageSubtitle", { count: network.supplierCount, countries: countryCount })}
          </p>
          <div className="mt-4 flex flex-wrap gap-6 sm:mt-5 text-sm">
            <div>
              <p className="text-2xl font-bold text-white">{network.supplierCount}</p>
              <p className="text-white/60">{t("suppliersCount")}</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{verifiedCount}</p>
              <p className="text-white/60">{t("verifiedCount")}</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{countryCount}</p>
              <p className="text-white/60">{t("countriesCount")}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-10 lg:px-8">
        <SuppliersClient
          initialSuppliers={suppliers}
          categoryFilters={directoryFilters(allSuppliers, locale)}
          providerLogos={providerLogos}
          providerPhotos={providerPhotos}
        />
      </div>
    </div>
  );
}
