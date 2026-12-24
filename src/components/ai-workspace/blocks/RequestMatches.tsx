"use client";

import { AlertCircle, ArrowUpRight, BadgeCheck, Layers, MapPin } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import LogoTile from "@/components/LogoTile";
import { glass, type AiBlock } from "@/components/ai-workspace/types";
import type { SupplierMatch } from "@/lib/ai/supplier-matching";

type Block = Extract<AiBlock, { type: "request_matches" }>;

function SupplierRow({ match, note }: { match: SupplierMatch; note?: string }) {
  const t = useTranslations("mateWorkspace");
  const s = match.supplier;
  return (
    <li>
      <Link
        href={`/supplier/${s.id}`}
        className="flex min-h-14 items-center gap-3 rounded-xl px-2 py-2 transition hover:bg-white/[0.07] focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-300"
      >
        <LogoTile
          src={s.logoUrl}
          alt=""
          initials={s.name.slice(0, 2).toUpperCase()}
          className="h-9 w-9 shrink-0 rounded-lg text-xs"
        />
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1.5">
            <span className="truncate text-sm font-semibold text-white">{s.name}</span>
            {s.verified && <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-emerald-300" aria-label={t("verified")} />}
          </span>
          <span className="flex items-center gap-1 text-xs text-white/60">
            <MapPin className="h-3 w-3 shrink-0" aria-hidden />
            <span className="truncate">{[s.country ?? s.location, note ?? match.listed].filter(Boolean).join(" · ")}</span>
          </span>
        </span>
        <ArrowUpRight className="h-4 w-4 shrink-0 text-white/50" aria-hidden />
      </Link>
    </li>
  );
}

/** Suppliers for each line of an attached or typed list. */
export default function RequestMatches({ block }: { block: Block }) {
  const t = useTranslations("mateWorkspace.request");
  const terms = [
    block.destination && t("deliverTo", { place: block.destination }),
    block.deadline && t("deadline", { date: block.deadline }),
  ].filter(Boolean);
  return (
    <>
      <p className="px-1 text-xs text-white/60">
        {t("checked", { count: block.items.length, total: block.totalConsidered })}
        {terms.length > 0 && ` · ${terms.join(" · ")}`}
      </p>

      {block.combined.length > 0 && (
        <section className={`${glass} p-3`}>
          <h4 className="flex items-center gap-2 px-2 pt-1 text-sm font-semibold text-white">
            <Layers className="h-4 w-4 text-sky-300" aria-hidden /> {t("combined")}
          </h4>
          <ul className="mt-1.5">
            {block.combined.map((c) => (
              <SupplierRow
                key={c.match.supplier.id}
                match={c.match}
                note={t("items", { list: c.items.map((i) => i + 1).join(", ") })}
              />
            ))}
          </ul>
        </section>
      )}

      {block.items.map(({ item, matches }, i) => {
        const facts = [item.grade, item.dimensions, item.quantity].filter(Boolean);
        return (
          <section key={i} className={`${glass} p-3`}>
            <div className="px-2 pt-1">
              <h4 className="break-words text-sm font-semibold text-white">
                {i + 1}. {item.item}
              </h4>
              {facts.length > 0 && <p className="mt-0.5 text-xs text-white/70">{facts.join(" · ")}</p>}
            </div>
            {matches.length ? (
              <ul className="mt-1.5">
                {matches.map((m) => (
                  <SupplierRow key={m.supplier.id} match={m} />
                ))}
              </ul>
            ) : (
              <p className="flex items-start gap-2 px-2 pb-1 pt-2 text-xs text-amber-200/90">
                <AlertCircle className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden />
                {t("none")}
              </p>
            )}
          </section>
        );
      })}
    </>
  );
}
