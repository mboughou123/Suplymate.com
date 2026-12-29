"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useCatalogNames } from "@/lib/use-catalog-names";
import { NO_CHOICE, type CategoryOptions, type FilterChoice } from "@/lib/filter-choice";
import CategoryFilterChips from "@/components/CategoryFilterChips";
import { ChevronDown, Search, SlidersHorizontal, X } from "lucide-react";

/** The type and attribute chips belong to the chosen category. */
export type SupplierFilterState = FilterChoice & {
  search: string;
  category: string;
  country: string;
  minRating: number;
  minReviews: number;
  verifiedOnly: boolean;
};

type Props = {
  state: SupplierFilterState;
  categories: string[];
  /** Extra sector chips whose `value` is matched by the parent's filter. */
  sectorChips?: { value: string; label: string }[];
  /** Types and attributes to offer under the chosen category. */
  categoryOptions?: CategoryOptions;
  countries: string[];
  onChange: (patch: Partial<SupplierFilterState>) => void;
  onReset: () => void;
  resultCount: number;
  /** Overrides the "N suppliers found" footer text. */
  resultLabel?: string;
  /** Hide country / rating / review / verified controls (e.g. for non-supplier listings). */
  hideSupplierFilters?: boolean;
  /** Phone layout: one swipeable chip row, dropdowns behind a toggle. */
  compact?: boolean;
};

const RATING_VALUES = [0, 4.0, 4.5] as const;
const REVIEW_VALUES = [0, 20, 100, 500] as const;

export default function SupplierFilters({
  state,
  categories,
  sectorChips = [],
  categoryOptions,
  countries,
  onChange,
  onReset,
  resultCount,
  resultLabel,
  hideSupplierFilters = false,
  compact = false,
}: Props) {
  const [moreOpen, setMoreOpen] = useState(false);
  const t = useTranslations("suppliers");
  const tCommon = useTranslations("common");
  const names = useCatalogNames();

  const ratingOptions = [
    { label: t("anyRating"), value: 0 },
    ...RATING_VALUES.filter((v) => v > 0).map((value) => ({
      label: `${value}+`,
      value,
    })),
  ];

  const reviewOptions = [
    { label: t("anyReviews"), value: 0 },
    ...REVIEW_VALUES.filter((v) => v > 0).map((value) => ({
      label: `${value}+`,
      value,
    })),
  ];

  const activeFilters =
    (state.category !== "All" ? 1 : 0) +
    (state.type ? 1 : 0) +
    state.attributes.length +
    (state.country !== "All" ? 1 : 0) +
    (state.minRating > 0 ? 1 : 0) +
    (state.minReviews > 0 ? 1 : 0) +
    (state.verifiedOnly ? 1 : 0);

  return (
    <div className={`rounded-2xl border border-slate-200 bg-white shadow-card ${compact ? "p-3 sm:p-5" : "p-5"}`}>
      {/* Search */}
      <div className="relative">
        <Search
          className="absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-dim"
          aria-hidden
        />
        <input
          type="search"
          placeholder={t("searchPlaceholder")}
          value={state.search}
          onChange={(e) => onChange({ search: e.target.value })}
          className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pe-3 ps-10 text-sm text-ink placeholder:text-ink-dim focus:border-cyan focus:outline-none focus:ring-2 focus:ring-cyan/20"
        />
      </div>

      {/* Category chips */}
      <div
        className={`flex gap-2 ${
          compact
            ? "-mx-3 mt-3 overflow-x-auto px-3 pb-1 [scrollbar-width:none] sm:mx-0 sm:mt-4 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0 [&>button]:shrink-0"
            : "mt-4 flex-wrap"
        }`}
      >
        {[
          { value: "All", label: tCommon("all") },
          ...categories.map((c) => ({ value: c, label: names.category(c) })),
          ...sectorChips,
        ].map((chip) => (
          <button
            key={chip.value}
            type="button"
            onClick={() => onChange({ category: chip.value, ...NO_CHOICE })}
            aria-pressed={state.category === chip.value}
            className={`min-h-10 rounded-full px-3.5 py-1.5 text-xs font-semibold transition sm:min-h-0 ${
              state.category === chip.value
                ? "bg-navy text-white shadow-sm"
                : "border border-slate-200 bg-white text-ink-muted hover:border-navy/30 hover:text-ink"
            }`}
          >
            {chip.label}
          </button>
        ))}
      </div>

      {categoryOptions && (
        <CategoryFilterChips options={categoryOptions} choice={state} onChange={onChange} className="mt-3" />
      )}

      {/* Dropdowns + toggles */}
      {compact && !hideSupplierFilters && (
        <button
          type="button"
          onClick={() => setMoreOpen((o) => !o)}
          aria-expanded={moreOpen}
          className="mt-3 inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-ink-muted sm:hidden"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden />
          {t("moreFilters")}
          <ChevronDown className={`h-3.5 w-3.5 transition-transform ${moreOpen ? "rotate-180" : ""}`} aria-hidden />
        </button>
      )}
      <div
        className={`mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 ${hideSupplierFilters ? "hidden" : ""} ${
          compact && !moreOpen ? "max-sm:hidden" : ""
        }`}
      >
        <label className="flex flex-col gap-1 text-xs font-medium text-ink-dim">
          {t("country")}
          <select
            value={state.country}
            onChange={(e) => onChange({ country: e.target.value })}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-ink focus:border-cyan focus:outline-none focus:ring-2 focus:ring-cyan/20"
          >
            <option value="All">{t("allCountries")}</option>
            {countries.map((c) => (
              <option key={c} value={c}>
                {names.country(c)}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-xs font-medium text-ink-dim">
          {t("minimumRating")}
          <select
            value={state.minRating}
            onChange={(e) => onChange({ minRating: Number(e.target.value) })}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-ink focus:border-cyan focus:outline-none focus:ring-2 focus:ring-cyan/20"
          >
            {ratingOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-xs font-medium text-ink-dim">
          {t("minimumReviews")}
          <select
            value={state.minReviews}
            onChange={(e) => onChange({ minReviews: Number(e.target.value) })}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-ink focus:border-cyan focus:outline-none focus:ring-2 focus:ring-cyan/20"
          >
            {reviewOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex items-end pb-0.5">
          <span className="flex w-full cursor-pointer items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-ink">
            <span className="font-medium">{t("verifiedOnly")}</span>
            <input
              type="checkbox"
              checked={state.verifiedOnly}
              onChange={(e) => onChange({ verifiedOnly: e.target.checked })}
              className="h-4 w-4 accent-emerald-600"
            />
          </span>
        </label>
      </div>

      {/* Footer row */}
      <div className="mt-3 flex items-center justify-between border-t sm:mt-4 border-slate-100 pt-3">
        <p className="flex items-center gap-1.5 text-xs text-ink-dim">
          <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden />
          {resultLabel ?? t("suppliersFound", { count: resultCount })}
          {activeFilters > 0 && ` · ${t("activeFilters", { count: activeFilters })}`}
        </p>
        {activeFilters > 0 && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 text-xs font-medium text-cyan hover:underline"
          >
            <X className="h-3.5 w-3.5" aria-hidden />
            {t("clearFilters")}
          </button>
        )}
      </div>
    </div>
  );
}
