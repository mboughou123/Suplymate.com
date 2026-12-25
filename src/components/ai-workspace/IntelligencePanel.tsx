"use client";

import { useTranslations } from "next-intl";
import { Factory, TrendingUp, Atom, Route } from "lucide-react";
import type { AiBlock, PanelTab } from "@/components/ai-workspace/types";
import { glass } from "@/components/ai-workspace/types";
import SupplierMatchCard from "@/components/ai-workspace/blocks/SupplierMatchCard";
import PriceComparisonTable from "@/components/ai-workspace/blocks/PriceComparisonTable";
import MaterialIntelCard from "@/components/ai-workspace/blocks/MaterialIntelCard";
import RequestMatches from "@/components/ai-workspace/blocks/RequestMatches";
import SourcingPlanCard from "@/components/ai-workspace/blocks/SourcingPlanCard";

type Props = {
  blocks: AiBlock[];
  tab: PanelTab;
  onTab: (t: PanelTab) => void;
};

const TABS: { id: PanelTab; icon: typeof Factory; type: AiBlock["type"] }[] = [
  { id: "matches", icon: Factory, type: "supplier_matches" },
  { id: "prices", icon: TrendingUp, type: "price_comparison" },
  { id: "materials", icon: Atom, type: "material_intel" },
  { id: "strategy", icon: Route, type: "sourcing_plan" },
];

export default function IntelligencePanel({ blocks, tab, onTab }: Props) {
  const t = useTranslations("mateWorkspace");
  // A list of items fills the same tab as a single shortlist.
  const fills = (b: AiBlock, type: AiBlock["type"]) => b.type === type || (type === "supplier_matches" && b.type === "request_matches");
  const has = (type: AiBlock["type"]) => blocks.some((b) => fills(b, type));
  const current = TABS.find((x) => x.id === tab);
  const block = current ? blocks.find((b) => fills(b, current.type)) : undefined;

  return (
    <div className="flex h-full flex-col">
      <div className="flex gap-1 overflow-x-auto rounded-xl border border-white/10 bg-white/[0.03] p-1">
        {TABS.map((item) => {
          const available = has(item.type);
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onTab(item.id)}
              className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition ${
                active ? "bg-white/10 text-white" : "text-white/55 hover:text-white"
              }`}
            >
              <item.icon className={`h-3.5 w-3.5 ${available ? "text-cyan-glow" : "text-white/30"}`} aria-hidden />
              {t(`tabs.${item.id}`)}
              {available && !active && <span className="h-1.5 w-1.5 rounded-full bg-cyan-glow" aria-hidden />}
            </button>
          );
        })}
      </div>

      <div className="mt-3 min-h-0 flex-1 space-y-3 overflow-y-auto pr-1">
        {!block ? (
          <div className={`${glass} flex h-48 flex-col items-center justify-center p-6 text-center`}>
            {current && <current.icon className="h-6 w-6 text-white/30" aria-hidden />}
            <p className="mt-3 text-sm text-white/60">
              {t(`empty.${tab}`)}
            </p>
          </div>
        ) : block.type === "supplier_matches" ? (
          <>
            <p className="px-1 text-[11px] text-white/45">
              {t("shortlisted", { count: block.matches.length, total: block.totalConsidered })}
            </p>
            {block.matches.map((m, i) => (
              <SupplierMatchCard key={m.supplier.id} match={m} rank={i + 1} />
            ))}
          </>
        ) : block.type === "request_matches" ? (
          <RequestMatches block={block} />
        ) : block.type === "price_comparison" ? (
          <PriceComparisonTable rows={block.rows} />
        ) : block.type === "material_intel" ? (
          block.materials.map((m) => <MaterialIntelCard key={m.id} material={m} />)
        ) : (
          <SourcingPlanCard steps={block.steps} />
        )}
      </div>
    </div>
  );
}
