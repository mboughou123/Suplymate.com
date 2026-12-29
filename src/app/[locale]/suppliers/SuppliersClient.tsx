"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { INDUSTRIES, KEYWORD_SECTORS } from "@/data/industries";
import SupplierCard from "@/components/SupplierCard";
import {
  listingSupplierMatches,
  supplierInIndustry,
  type ListingSupplier,
} from "@/lib/supplier-listing";
import SupplierCardSkeleton from "@/components/SupplierCardSkeleton";
import SupplierFilters, {
  type SupplierFilterState,
} from "@/components/SupplierFilters";
import { matchesChoice, NO_CHOICE, openOptions, type DirectoryFilters } from "@/lib/filter-choice";
import { ChevronLeft, ChevronRight, SearchX } from "lucide-react";
import { supplierHasUsableCardImage } from "@/lib/image-fallback";
import {
  LOGISTICS_CATEGORY_ID,
  LOGISTICS_PROVIDERS,
  providerGroup,
  providerMatches,
  sortProvidersLogoFirst,
  type ProviderGroup,
} from "@/data/logistics-providers";
import LogisticsProviderCard from "@/components/logistics/LogisticsProviderCard";
import LockedResultsPanel from "@/components/plan/LockedResultsPanel";
import { GUEST, useViewerEntitlements } from "@/lib/entitlements-client";
import { splitByCategoryAllowance } from "@/lib/plan-gating";

type Props = {
  initialSuppliers: ListingSupplier[];
  /** Types and attributes per category; the homepage panel leaves them out. */
  categoryFilters?: DirectoryFilters;
  /** Published media-library logo per logistics provider id. */
  providerLogos?: Record<string, string>;
  /** Published media-library photos per logistics provider id. */
  providerPhotos?: Record<string, string[]>;
  /** Rendered inside a scrolling panel (homepage hero) instead of the page. */
  embedded?: boolean;
};

const PAGE_SIZE = 12;

const DEFAULT_FILTERS: SupplierFilterState = {
  search: "",
  category: "All",
  country: "All",
  minRating: 0,
  minReviews: 0,
  verifiedOnly: false,
  ...NO_CHOICE,
};

const SECTOR_CHIPS = KEYWORD_SECTORS;
const SECTOR_PREFIX = "industry:";
const LOGISTICS_VALUE = `${SECTOR_PREFIX}${LOGISTICS_CATEGORY_ID}`;
type ProviderGroupFilter = "all" | ProviderGroup;
const PROVIDER_GROUP_LABEL_KEYS: Record<ProviderGroupFilter, "groupAll" | "groupInsurance" | "groupLogistics"> = {
  all: "groupAll",
  insurance: "groupInsurance",
  logistics: "groupLogistics",
};
const PROVIDER_GROUPS = Object.keys(PROVIDER_GROUP_LABEL_KEYS) as ProviderGroupFilter[];

function isProviderGroupFilter(value: string | null): value is ProviderGroupFilter {
  return PROVIDER_GROUPS.some((g) => g === value);
}

function matchesCategoryFilter(s: ListingSupplier, value: string): boolean {
  if (value === "All") return true;
  if (value.startsWith(SECTOR_PREFIX)) {
    const sector = SECTOR_CHIPS.find((i) => `${SECTOR_PREFIX}${i.id}` === value);
    return sector ? supplierInIndustry(s, sector) : true;
  }
  return categoryOf(s) === value;
}

function categoryOf(s: ListingSupplier): string {
  return s.category ?? s.industry;
}

function ratingOf(s: ListingSupplier): number {
  return s.googleRating ?? s.rating ?? 0;
}

function reviewsOf(s: ListingSupplier): number {
  return s.googleReviews ?? s.reviewCount ?? 0;
}

export default function SuppliersClient({ initialSuppliers, categoryFilters, providerLogos, providerPhotos, embedded = false }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const t = useTranslations("suppliers");
  const tCommon = useTranslations("common");
  const industry = useTranslations("catalog.industry");
  const tLogistics = useTranslations("logistics");
  const [providerGroupFilter, setProviderGroupFilter] = useState<ProviderGroupFilter>("all");
  const [filters, setFilters] = useState<SupplierFilterState>(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareMode, setCompareMode] = useState(false);

  const categories = useMemo(
    () =>
      Array.from(new Set(initialSuppliers.map(categoryOf))).sort((a, b) =>
        a.localeCompare(b)
      ),
    [initialSuppliers]
  );

  const countries = useMemo(
    () =>
      Array.from(
        new Set(
          initialSuppliers.map((s) => s.country ?? s.location.split(",").pop()!.trim())
        )
      ).sort((a, b) => a.localeCompare(b)),
    [initialSuppliers]
  );

  const candidates = useMemo(() => {
    const q = filters.search.toLowerCase().trim();
    return initialSuppliers
      .filter((s) => {
        if (!matchesCategoryFilter(s, filters.category)) return false;
        const country = s.country ?? s.location.split(",").pop()!.trim();
        if (filters.country !== "All" && country !== filters.country) return false;
        if (ratingOf(s) < filters.minRating) return false;
        if (reviewsOf(s) < filters.minReviews) return false;
        if (filters.verifiedOnly && !s.verified) return false;
        if (!q) return true;
        return listingSupplierMatches(s, q);
      })
      .sort((a, b) => {
        // Image-bearing suppliers first (empty cards look untrustworthy),
        // then by Suplymate score, then alphabetically.
        const hasImg = (s: ListingSupplier) => (supplierHasUsableCardImage(s) ? 1 : 0);
        const img = hasImg(b) - hasImg(a);
        if (img) return img;
        const score =
          (b.score ?? b.reliabilityScore) - (a.score ?? a.reliabilityScore);
        if (score) return score;
        // Fixed locale: server and browser must agree on the order.
        return a.name.localeCompare(b.name, "en");
      });
  }, [filters, initialSuppliers]);

  // The type and attribute chips come last, and only those that lead to a supplier.
  const { filtered, categoryOptions } = useMemo(() => {
    const options = categoryFilters?.options.find((o) => o.category === filters.category);
    if (!categoryFilters || !options) return { filtered: candidates };
    // No known product: listed under the category, but under no type or attribute.
    const productsOf = (s: ListingSupplier) => categoryFilters.tags[s.id] ?? [[]];
    return {
      filtered: candidates.filter((s) => productsOf(s).some((tags) => matchesChoice(tags, filters))),
      categoryOptions: openOptions(options, candidates.map(productsOf), filters),
    };
  }, [candidates, categoryFilters, filters]);

  const showingProviders = filters.category === LOGISTICS_VALUE;
  const filteredProviders = useMemo(
    () =>
      sortProvidersLogoFirst(
        LOGISTICS_PROVIDERS.filter(
          (p) =>
            (providerGroupFilter === "all" || providerGroup(p.kind) === providerGroupFilter) &&
            providerMatches(p, filters.search),
        ),
        providerLogos,
      ),
    [filters.search, providerGroupFilter, providerLogos],
  );

  // Deep links: `/suppliers?q=<text>` from the search boxes,
  // `/suppliers?category=<name>` from the homepage finder. From the Solutions menu: `/suppliers?industry=<id>` pre-selects
  // the matching directory category (or falls back to a text search). Read from
  // window.location so this statically rendered page needs no Suspense boundary.
  useEffect(() => {
    if (embedded) return;
    const query = new URLSearchParams(window.location.search);
    const text = query.get("q")?.trim();
    if (text) {
      setFilters((f) => ({ ...f, search: text }));
      return;
    }
    const wanted = query.get("category");
    if (wanted && categories.includes(wanted)) {
      setFilters((f) => ({ ...f, category: wanted }));
      return;
    }
    const industryId = query.get("industry");
    if (!industryId) return;
    if (industryId === LOGISTICS_CATEGORY_ID) {
      setFilters((f) => ({ ...f, category: LOGISTICS_VALUE }));
      const type = query.get("type");
      if (isProviderGroupFilter(type)) setProviderGroupFilter(type);
      return;
    }
    const industry = INDUSTRIES.find((i) => i.id === industryId);
    if (!industry) return;
    if (SECTOR_CHIPS.includes(industry)) {
      setFilters((f) => ({ ...f, category: `${SECTOR_PREFIX}${industry.id}` }));
      return;
    }
    const category = industry.legacyCategories.find((c) => categories.includes(c));
    setFilters((f) => (category ? { ...f, category } : { ...f, search: industry.name }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Reset to page 1 and show a brief loading state whenever filters change
  // (not on first load: the server already rendered the first page).
  const lastFilters = useRef(filters);
  useEffect(() => {
    if (lastFilters.current === filters) return;
    lastFilters.current = filters;
    setPage(1);
    setLoading(true);
    const t = setTimeout(() => setLoading(false), 280);
    return () => clearTimeout(t);
  }, [filters]);

  // The page is static HTML, so it starts from the guest view; that puts real
  // supplier links in the page for search engines. A signed-in viewer's plan
  // replaces it once known.
  const viewer = useViewerEntitlements();
  const entitlements = viewer ?? (embedded ? null : GUEST);
  const supplierLimit = entitlements?.suppliersPerCategory ?? null;
  const { open: visible, locked } = useMemo(
    () => splitByCategoryAllowance(filtered, supplierLimit, categoryOf),
    [filtered, supplierLimit],
  );

  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = visible.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  function patch(p: Partial<SupplierFilterState>) {
    setFilters((f) => ({ ...f, ...p }));
  }

  function goToPage(n: number) {
    setPage(n);
    setLoading(true);
    setTimeout(() => setLoading(false), 200);
    if (embedded) {
      rootRef.current?.parentElement?.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function toggleCompare(id: string) {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 4) return prev;
      return [...prev, id];
    });
  }

  const compareHref = useMemo(
    () => `/suppliers/compare?ids=${compareIds.join(",")}`,
    [compareIds]
  );

  return (
    <div ref={rootRef}>
      <div
        className={`mb-3 flex-wrap items-center gap-3 sm:mb-0 sm:mt-4 ${showingProviders ? "hidden" : embedded ? "hidden sm:flex" : "flex"}`}
      >
        <button
          type="button"
          onClick={() => {
            setCompareMode((m) => !m);
            if (compareMode) setCompareIds([]);
          }}
          className={`min-h-10 rounded-lg border px-3 py-1.5 text-sm font-medium sm:min-h-0 ${
            compareMode
              ? "border-cyan bg-cyan/10 text-cyan"
              : "border-slate-200 text-ink-muted hover:border-cyan/40"
          }`}
        >
          {compareMode ? t("exitCompareMode") : t("compareSuppliers")}
        </button>
        {compareMode && compareIds.length >= 2 && (
          <Link
            href={compareHref}
            className="rounded-lg bg-cyan px-4 py-1.5 text-sm font-semibold text-white hover:bg-cyan/90"
          >
            {t("compareSelected", { count: compareIds.length })}
          </Link>
        )}
        {compareMode && (
          <span className="text-xs text-ink-dim">{t("selectSuppliersHint")}</span>
        )}
      </div>

      <SupplierFilters
        state={filters}
        categories={categories}
        sectorChips={[
          ...SECTOR_CHIPS.map((i) => ({ value: `${SECTOR_PREFIX}${i.id}`, label: industry.has(i.id as never) ? industry(i.id as never) : i.name })),
          { value: LOGISTICS_VALUE, label: tLogistics("chipLabel") },
        ]}
        categoryOptions={categoryOptions}
        countries={countries}
        onChange={patch}
        onReset={() => {
          setFilters(DEFAULT_FILTERS);
          setProviderGroupFilter("all");
        }}
        resultCount={showingProviders ? filteredProviders.length : filtered.length}
        resultLabel={showingProviders ? tLogistics("providersFound", { count: filteredProviders.length }) : undefined}
        hideSupplierFilters={showingProviders}
        compact
      />

      {showingProviders ? (
        <section className="mt-6" aria-label={tLogistics("chipLabel")}>
          <p className="max-w-3xl text-sm text-ink-muted">{tLogistics("directoryIntro")}</p>
          <div className="mt-4 inline-flex rounded-xl border border-slate-200 bg-white p-1" role="group">
            {PROVIDER_GROUPS.map((g) => (
              <button
                key={g}
                type="button"
                aria-pressed={providerGroupFilter === g}
                onClick={() => setProviderGroupFilter(g)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  providerGroupFilter === g ? "bg-navy text-white" : "text-ink-muted hover:text-ink"
                }`}
              >
                {tLogistics(PROVIDER_GROUP_LABEL_KEYS[g])}
              </button>
            ))}
          </div>
          {filteredProviders.length === 0 ? (
            <div className="mt-16 flex flex-col items-center text-center text-ink-dim">
              <SearchX className="mb-3 h-10 w-10 text-slate-300" aria-hidden />
              <p className="font-semibold text-ink">{t("noMatchTitle")}</p>
              <p className="mt-1 text-sm">{t("noMatchSubtitle")}</p>
            </div>
          ) : (
            <div className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {filteredProviders.map((provider) => (
                <LogisticsProviderCard
                  key={provider.id}
                  provider={provider}
                  logoUrl={providerLogos?.[provider.id]}
                  photoUrl={providerPhotos?.[provider.id]?.[0]}
                />
              ))}
            </div>
          )}
        </section>
      ) : loading || !entitlements ? (
        <div className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <SupplierCardSkeleton key={i} />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-16 flex flex-col items-center text-center text-ink-dim">
          <SearchX className="mb-3 h-10 w-10 text-slate-300" aria-hidden />
          <p className="font-semibold text-ink">{t("noMatchTitle")}</p>
          <p className="mt-1 text-sm">{t("noMatchSubtitle")}</p>
        </div>
      ) : (
        <>
          <div className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {pageItems.map((supplier, index) => (
              <div key={supplier.id} id={supplier.id} className="relative">
                {compareMode && (
                  <label className="absolute right-3 top-3 z-10 flex items-center gap-1 rounded-lg bg-white/95 px-2 py-1 text-xs shadow-sm">
                    <input
                      type="checkbox"
                      checked={compareIds.includes(supplier.id)}
                      onChange={() => toggleCompare(supplier.id)}
                      disabled={!compareIds.includes(supplier.id) && compareIds.length >= 4}
                    />
                    {tCommon("compare")}
                  </label>
                )}
                <SupplierCard
                  supplier={supplier}
                  priority={!embedded && safePage === 1 && index === 0}
                />
              </div>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-1.5 sm:mt-10 sm:gap-2">
              <button
                type="button"
                disabled={safePage === 1}
                onClick={() => goToPage(safePage - 1)}
                className="inline-flex h-11 items-center gap-1 sm:h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-ink-muted transition hover:border-cyan/40 hover:text-ink disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden />
                {tCommon("prev")}
              </button>

              {Array.from({ length: totalPages }).map((_, i) => {
                const n = i + 1;
                // Compact pagination: show first, last, and neighbors.
                if (
                  n !== 1 &&
                  n !== totalPages &&
                  Math.abs(n - safePage) > 1
                ) {
                  if (n === 2 || n === totalPages - 1)
                    return (
                      <span key={n} className="px-1 text-ink-dim">
                        …
                      </span>
                    );
                  return null;
                }
                return (
                  <button
                    key={n}
                    type="button"
                    onClick={() => goToPage(n)}
                    className={`h-11 w-11 rounded-lg sm:h-9 sm:w-9 text-sm font-semibold transition ${
                      n === safePage
                        ? "bg-navy text-white"
                        : "border border-slate-200 bg-white text-ink-muted hover:border-cyan/40 hover:text-ink"
                    }`}
                  >
                    {n}
                  </button>
                );
              })}

              <button
                type="button"
                disabled={safePage === totalPages}
                onClick={() => goToPage(safePage + 1)}
                className="inline-flex h-11 items-center gap-1 sm:h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-ink-muted transition hover:border-cyan/40 hover:text-ink disabled:opacity-40"
              >
                {tCommon("next")}
                <ChevronRight className="h-4 w-4" aria-hidden />
              </button>
            </div>
          )}

          {safePage === totalPages && supplierLimit !== null && (
            <LockedResultsPanel
              kind="suppliers"
              lockedCount={locked.length}
              limit={supplierLimit}
              signedIn={entitlements?.signedIn ?? false}
            />
          )}

          <p className="mt-4 text-center text-xs text-ink-dim">
            {t("pageInfo", {
              current: safePage,
              total: totalPages,
              shown: pageItems.length,
              totalResults: visible.length,
            })}
          </p>
        </>
      )}
    </div>
  );
}
