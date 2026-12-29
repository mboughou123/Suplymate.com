"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useCatalogNames } from "@/lib/use-catalog-names";
import { useLocale, useTranslations } from "next-intl";
import { ChevronDown, Search, SlidersHorizontal, Loader2, PackageX } from "lucide-react";
import PublicProductCard from "@/components/PublicProductCard";
import CategoryFilterChips from "@/components/CategoryFilterChips";
import LockedResultsPanel from "@/components/plan/LockedResultsPanel";
import { useViewerEntitlements } from "@/lib/entitlements-client";
import { splitByCategoryAllowance } from "@/lib/plan-gating";
import type {
  PublicProductCard as PublicProduct,
  CatalogueFacets,
} from "@/lib/public-products";
import { NO_CHOICE, type CategoryOptions } from "@/lib/filter-choice";
import {
  EMPTY_PRODUCT_FILTERS,
  shouldFetchProductsOnFilterChange,
  type ProductListFilters,
} from "@/lib/products-query";

type Props = {
  initialItems: PublicProduct[];
  initialTotal: number;
  initialHasMore: boolean;
  pageSize: number;
  facets: CatalogueFacets;
};

type Filters = ProductListFilters;

const EMPTY_FILTERS: Filters = EMPTY_PRODUCT_FILTERS;

function buildQuery(f: Filters, page: number, pageSize: number, locale: string): string {
  const p = new URLSearchParams();
  p.set("page", String(page));
  p.set("pageSize", String(pageSize));
  p.set("locale", locale);
  if (f.search.trim()) p.set("search", f.search.trim());
  if (f.category) p.set("category", f.category);
  if (f.type) p.set("type", f.type);
  for (const id of f.attributes) p.append("attribute", id);
  if (f.supplierId) p.set("supplierId", f.supplierId);
  if (f.country) p.set("country", f.country);
  if (f.verifiedOnly) p.set("verifiedOnly", "1");
  if (f.hasPrice) p.set("hasPrice", "1");
  return p.toString();
}

function CardSkeleton() {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card">
      <div className="h-44 w-full animate-pulse bg-slate-200" />
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="h-4 w-3/4 animate-pulse rounded bg-slate-200" />
        <div className="h-3 w-1/2 animate-pulse rounded bg-slate-100" />
        <div className="mt-2 h-12 w-full animate-pulse rounded-xl bg-slate-100" />
        <div className="mt-auto flex gap-2">
          <div className="h-10 flex-1 animate-pulse rounded-xl bg-slate-100" />
          <div className="h-10 flex-1 animate-pulse rounded-xl bg-slate-100" />
        </div>
      </div>
    </div>
  );
}

export default function ProductsClient({
  initialItems,
  initialTotal,
  initialHasMore,
  pageSize,
  facets,
}: Props) {
  const t = useTranslations("products");
  const locale = useLocale();
  const names = useCatalogNames();
  const tErrors = useTranslations("errors");
  const [items, setItems] = useState<PublicProduct[]>(initialItems);
  const [total, setTotal] = useState(initialTotal);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [categoryFilters, setCategoryFilters] = useState<CategoryOptions | null>(null);
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [initialLoad, setInitialLoad] = useState(false);
  /** Phones keep the filters folded so results start on the first screen. */
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Track the "active" filter set we're paginating against to avoid races.
  const activeFiltersRef = useRef<Filters>(EMPTY_FILTERS);
  const previousFiltersRef = useRef<Filters | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const entitlements = useViewerEntitlements();
  const productLimit = entitlements?.productsPerCategory ?? null;
  const { open: visibleItems, locked } = useMemo(
    () => splitByCategoryAllowance(items, productLimit, (p) => p.category),
    [items, productLimit],
  );
  // Limited plans stop paging once a category runs past its allowance.
  const canLoadMore = hasMore && locked.length === 0;

  const fetchPage = useCallback(
    async (f: Filters, nextPage: number, replace: boolean) => {
      setLoading(true);
      setError(null);
      // Picks can follow each other fast: an answer to an older one is dropped.
      const isStale = () => f !== activeFiltersRef.current;
      try {
        const res = await fetch(`/api/products?${buildQuery(f, nextPage, pageSize, locale)}`);
        if (!res.ok) throw new Error("bad response");
        const data = (await res.json()) as {
          items: PublicProduct[];
          total: number;
          hasMore: boolean;
          categoryFilters: CategoryOptions | null;
        };
        if (isStale()) return;
        setItems((prev) => (replace ? data.items : [...prev, ...data.items]));
        setTotal(data.total);
        setHasMore(data.hasMore);
        setCategoryFilters(data.categoryFilters);
        setPage(nextPage);
      } catch {
        if (!isStale()) setError(tErrors("generic"));
      } finally {
        if (!isStale()) {
          setLoading(false);
          setInitialLoad(false);
        }
      }
    },
    [pageSize, locale, tErrors]
  );

  // Debounced reload whenever filters change. Skip the mount refetch — page 1
  // of the default query is already in `initialItems` from the server.
  useEffect(() => {
    const handle = setTimeout(() => {
      const previous = previousFiltersRef.current;
      previousFiltersRef.current = filters;
      if (!shouldFetchProductsOnFilterChange({ previous, next: filters })) {
        return;
      }
      activeFiltersRef.current = filters;
      setInitialLoad(true);
      fetchPage(filters, 1, true);
    }, 300);
    return () => clearTimeout(handle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  // Infinite scroll via IntersectionObserver.
  useEffect(() => {
    const node = sentinelRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && canLoadMore && !loading) {
          fetchPage(activeFiltersRef.current, page + 1, false);
        }
      },
      { rootMargin: "400px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [canLoadMore, loading, page, fetchPage]);

  const update = <K extends keyof Filters>(key: K, value: Filters[K]) =>
    setFilters((prev) => ({ ...prev, [key]: value }));

  const activeFilterCount =
    (filters.category ? 1 : 0) +
    (filters.type ? 1 : 0) +
    filters.attributes.length +
    (filters.supplierId ? 1 : 0) +
    (filters.country ? 1 : 0) +
    (filters.verifiedOnly ? 1 : 0) +
    (filters.hasPrice ? 1 : 0);

  return (
    <>
      {/* Search */}
      <div className="mb-3 max-w-2xl lg:mb-8">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-dim" />
          <input
            type="search"
            placeholder={t("searchPlaceholder")}
            value={filters.search}
            onChange={(e) => update("search", e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-4 text-sm shadow-sm focus:border-mustard focus:outline-none focus:ring-2 focus:ring-mustard/20"
          />
        </div>
      </div>

      <div className="grid gap-4 lg:gap-8 lg:grid-cols-[260px_1fr]">
        {/* Filters */}
        <aside className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-1 shadow-card lg:self-start lg:p-6">
          <button
            type="button"
            onClick={() => setFiltersOpen((o) => !o)}
            aria-expanded={filtersOpen}
            aria-controls="product-filters"
            className="flex min-h-11 w-full items-center gap-2 text-sm font-semibold text-ink lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4 text-ink-dim" aria-hidden />
            {t("filters")}
            {activeFilterCount > 0 && (
              <span className="rounded-full bg-navy px-2 py-0.5 text-xs text-white">{activeFilterCount}</span>
            )}
            <ChevronDown
              className={`ml-auto h-4 w-4 text-ink-dim transition-transform ${filtersOpen ? "rotate-180" : ""}`}
              aria-hidden
            />
          </button>
          <h2 className="hidden items-center gap-2 text-sm font-semibold uppercase tracking-wider text-ink-dim lg:flex">
            <SlidersHorizontal className="h-4 w-4" /> {t("filters")}
          </h2>

          <div
            id="product-filters"
            className={`mt-2 space-y-4 pb-4 lg:mt-6 lg:block lg:space-y-5 lg:pb-0 ${filtersOpen ? "" : "hidden"}`}
          >
            <div>
              <label className="text-xs font-medium text-ink-muted">{t("category")}</label>
              <select
                value={filters.category}
                onChange={(e) => setFilters((prev) => ({ ...prev, category: e.target.value, ...NO_CHOICE }))}
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm max-lg:bg-white max-lg:py-2.5 focus:border-mustard focus:outline-none"
              >
                <option value="">{t("allCategories")}</option>
                {facets.categories.map((c) => (
                  <option key={c} value={c}>
                    {names.category(c)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-medium text-ink-muted">{t("supplier")}</label>
              <select
                value={filters.supplierId}
                onChange={(e) => update("supplierId", e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm max-lg:bg-white max-lg:py-2.5 focus:border-mustard focus:outline-none"
              >
                <option value="">{t("allSuppliers")}</option>
                {facets.suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-medium text-ink-muted">{t("supplierCountry")}</label>
              <select
                value={filters.country}
                onChange={(e) => update("country", e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm max-lg:bg-white max-lg:py-2.5 focus:border-mustard focus:outline-none"
              >
                <option value="">{t("anyCountry")}</option>
                {facets.countries.map((c) => (
                  <option key={c} value={c}>
                    {names.country(c)}
                  </option>
                ))}
              </select>
            </div>

            <label className="flex min-h-10 items-center gap-2 text-sm text-ink lg:min-h-0">
              <input
                type="checkbox"
                checked={filters.verifiedOnly}
                onChange={(e) => update("verifiedOnly", e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-cyan focus:ring-cyan"
              />
              {t("verifiedSuppliersOnly")}
            </label>

            <label className="flex min-h-10 items-center gap-2 text-sm text-ink lg:min-h-0">
              <input
                type="checkbox"
                checked={filters.hasPrice}
                onChange={(e) => update("hasPrice", e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-cyan focus:ring-cyan"
              />
              {t("publicPriceAvailable")}
            </label>

            {(activeFilterCount > 0 || filters.search) && (
              <button
                type="button"
                onClick={() => setFilters(EMPTY_FILTERS)}
                className="w-full rounded-lg border border-slate-200 py-2 text-sm font-medium text-ink-muted hover:bg-white"
              >
                {t("resetFilters")}
              </button>
            )}
          </div>
        </aside>

        {/* Results */}
        <div className="min-w-0">
          {categoryFilters?.category === filters.category && (
            <CategoryFilterChips
              options={categoryFilters}
              choice={filters}
              onChange={(patch) => setFilters((prev) => ({ ...prev, ...patch }))}
              className="mb-4"
            />
          )}
          <p className="mb-4 text-sm text-ink-muted lg:mb-6">
            {t("productCount", { count: total })}
            {activeFilterCount > 0 ? ` ${t("matchFilters")}` : ""}
          </p>

          {error && (
            <div className="mb-6 flex items-center justify-between rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
              <span>{error}</span>
              <button
                onClick={() => fetchPage(activeFiltersRef.current, 1, true)}
                className="font-semibold underline"
              >
                {t("retry")}
              </button>
            </div>
          )}

          {initialLoad ? (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <CardSkeleton key={i} />
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-20 text-center">
              <PackageX className="h-10 w-10 text-slate-300" aria-hidden />
              <p className="mt-3 font-semibold text-ink">{t("noProductsTitle")}</p>
              <p className="mt-1 text-sm text-ink-muted">{t("noProductsSubtitle")}</p>
            </div>
          ) : (
            <>
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {visibleItems.map((item, index) => (
                  <PublicProductCard key={item.id} data={item} priority={index === 0} />
                ))}
              </div>

              {productLimit !== null && !canLoadMore && (
                <LockedResultsPanel
                  kind="products"
                  lockedCount={Math.max(locked.length, total - visibleItems.length)}
                  limit={productLimit}
                  signedIn={entitlements?.signedIn ?? false}
                />
              )}

              {/* Infinite-scroll sentinel + loader */}
              <div ref={sentinelRef} className="h-10" />
              {loading && !initialLoad && (
                <div className="mt-6 flex items-center justify-center gap-2 text-sm text-ink-muted">
                  <Loader2 className="h-4 w-4 animate-spin" /> {t("loadingMore")}
                </div>
              )}
              {!hasMore && productLimit === null && items.length > 0 && (
                <p className="mt-8 text-center text-xs text-ink-dim">
                  {t("endOfResults", { shown: items.length, total })}
                </p>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}
