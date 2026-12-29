"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { X } from "lucide-react";
import { isOnPath, parentOf, suits, type CategoryOptions, type FilterChoice, type FilterOption } from "@/lib/filter-choice";

type Props = {
  /** Only the choices worth showing (`openOptions`). */
  options: CategoryOptions;
  choice: FilterChoice;
  onChange: (patch: Partial<FilterChoice>) => void;
  className: string;
};

/** A row longer than FOLD_AT shows its first FOLD_TO chips, plus the picked ones, until it is opened. */
const FOLD_AT = 16;
const FOLD_TO = 12;

/** The "Type" and "Attributes" rows under a chosen category. */
export default function CategoryFilterChips({ options, choice, onChange, className }: Props) {
  const t = useTranslations("common");
  const below = (id: string) => options.types.filter((o) => parentOf(o.id) === id);

  // A type without sub-types keeps its neighbours in view, so one tap switches.
  const chosen = choice.type || options.id;
  const level = below(chosen).length > 0 ? chosen : parentOf(chosen);

  return (
    // The key folds the rows again when another category is chosen.
    <div key={options.id} className={`space-y-3 ${className}`}>
      <ChipRow
        label={t("type")}
        chips={[...options.types.filter((o) => isOnPath(o.id, level)), ...below(level)]}
        isPicked={(id) => isOnPath(id, choice.type)}
        onPick={(id, picked) => {
          const type = picked ? parentOf(id) : id;
          // A chip that belongs to one type, such as a hardness, goes when that type does.
          const gone = options.attributes.filter((o) => !suits(o, type)).map((o) => o.id);
          onChange({
            type: type === options.id ? "" : type,
            attributes: choice.attributes.filter((a) => !gone.includes(a)),
          });
        }}
      />
      <ChipRow
        label={t("attributes")}
        chips={options.attributes}
        isPicked={(id) => choice.attributes.includes(id)}
        onPick={(id, picked) =>
          onChange({ attributes: picked ? choice.attributes.filter((a) => a !== id) : [...choice.attributes, id] })
        }
      />
    </div>
  );
}

function ChipRow({
  label,
  chips,
  isPicked,
  onPick,
}: {
  label: string;
  chips: FilterOption[];
  isPicked: (id: string) => boolean;
  onPick: (id: string, picked: boolean) => void;
}) {
  const t = useTranslations("common");
  const [isOpen, setIsOpen] = useState(false);
  if (chips.length === 0) return null;
  const folds = chips.length > FOLD_AT;
  const shown = folds && !isOpen ? chips.filter(({ id }, i) => i < FOLD_TO || isPicked(id)) : chips;
  return (
    <div
      role="group"
      aria-label={label}
      className="-mx-3 flex items-center gap-2 overflow-x-auto px-3 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
    >
      <span className="shrink-0 text-xs font-medium text-ink-dim">{label}</span>
      {shown.map(({ id, name }) => {
        const picked = isPicked(id);
        return (
          <button
            key={id}
            type="button"
            aria-pressed={picked}
            onClick={() => onPick(id, picked)}
            className={`inline-flex min-h-10 shrink-0 items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium transition sm:min-h-0 ${
              picked ? "border-navy bg-slate-100 text-ink" : "border-slate-200 bg-white text-ink-muted hover:border-navy/30 hover:text-ink"
            }`}
          >
            {name}
            {picked && <X className="h-3.5 w-3.5" aria-hidden />}
          </button>
        );
      })}
      {folds && (
        <button
          type="button"
          aria-expanded={isOpen}
          onClick={() => setIsOpen(!isOpen)}
          className="min-h-10 shrink-0 px-2 py-1 text-xs font-medium text-ink-muted underline underline-offset-2 transition hover:text-ink sm:min-h-0"
        >
          {t(isOpen ? "showLess" : "showMore")}
        </button>
      )}
    </div>
  );
}
