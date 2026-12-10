import { getTranslations, setRequestLocale } from "next-intl/server";
import { getSuppliersFromDb } from "@/lib/data-service";
import { getPublishedProviderLogos, getPublishedProviderPhotos } from "@/lib/media-store";
import { publicSupplierStats } from "@/lib/sourced-facts";
import { toListingSupplier } from "@/lib/supplier-listing";
import SuppliersClient from "./SuppliersClient";

// Static + ISR: the directory is read-mostly (admin approvals land within the
// revalidation window) and the slim listing is filtered client-side.
export const revalidate = 300;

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
      <div className="relative overflow-hidden bg-[#241a47] py-14 text-white">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute left-1/4 top-[-60%] h-[50vh] w-[55vw] -translate-x-1/2 rounded-full bg-violet-400/40 blur-[140px]" />
          <div className="absolute right-1/4 top-[-45%] h-[45vh] w-[50vw] translate-x-1/2 rounded-full bg-cyan/30 blur-[140px]" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-violet-200">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            {t("badge")}
          </span>
          <h1 className="mt-3 font-display text-3xl font-bold sm:text-4xl">
            {t("pageTitle")}
          </h1>
          <p className="mt-3 max-w-2xl text-white/75">
            {t("pageSubtitle", { count: network.supplierCount, countries: countryCount })}
          </p>
          <div className="mt-5 flex flex-wrap gap-6 text-sm">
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

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <SuppliersClient initialSuppliers={suppliers} providerLogos={providerLogos} providerPhotos={providerPhotos} />
      </div>
    </div>
  );
}
