import type { Metadata } from "next";
import type { Locale } from "@/i18n/routing";
import { buildPageAlternates } from "@/lib/locale-metadata";
import { getTranslations } from "next-intl/server";
import { getPublicProductsPage } from "@/lib/public-products";
import { PRODUCT_LIST_PAGE_SIZE } from "@/lib/products-query";
import ProductsClient from "./ProductsClient";

// Same ISR window as /suppliers — the catalogue is read-mostly and the
// previous force-dynamic setting made TTFB ~1.7s on phones.
export const revalidate = 3600;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });
  return {
    title: t("productsTitle"),
    description: t("productsDescription"),
    alternates: buildPageAlternates(locale as Locale, "/products"),
  };
}

export default async function ProductsPage() {
  const t = await getTranslations("products");
  const initial = await getPublicProductsPage({ page: 1, pageSize: PRODUCT_LIST_PAGE_SIZE });

  return (
    <div className="bg-transparent min-h-screen">
      <div className="bg-gradient-to-br from-navy-dark to-navy py-8 text-white sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-3xl font-bold sm:text-4xl">{t("pageTitle")}</h1>
          <p className="mt-3 max-w-2xl text-white/75">{t("pageSubtitle")}</p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-10 lg:px-8">
        <ProductsClient
          initialItems={initial.items}
          initialTotal={initial.total}
          initialHasMore={initial.hasMore}
          pageSize={initial.pageSize}
          facets={initial.facets}
        />
      </div>
    </div>
  );
}
