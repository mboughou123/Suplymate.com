"use client";

import { useTranslations } from "next-intl";
import { WORKFLOW_STAGES, type WorkflowStageId } from "@/lib/ai/sourcing-plan";
import { Check } from "lucide-react";

export default function WorkflowStrip({ stage }: { stage: WorkflowStageId | null }) {
  const t = useTranslations("mateWorkspace");
  const activeIdx = stage ? WORKFLOW_STAGES.indexOf(stage) : -1;
  return (
    <ol className="flex items-center gap-1 overflow-x-auto pb-1 text-[11px]" aria-label={t("workflowLabel")}>
      {WORKFLOW_STAGES.map((s, i) => {
        const done = i < activeIdx;
        const active = i === activeIdx;
        return (
          <li key={s} className="flex shrink-0 items-center gap-1">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-medium transition-colors ${
                active
                  ? "border-sky-300/40 bg-sky-400/15 text-sky-200 shadow-[0_0_18px_rgba(56,189,248,0.25)]"
                  : done
                    ? "border-white/15 bg-white/5 text-white/70"
                    : "border-white/10 text-white/50"
              }`}
            >
              {done ? (
                <Check className="h-3 w-3" aria-hidden />
              ) : (
                <span className={`h-1.5 w-1.5 rounded-full ${active ? "bg-sky-300" : "bg-white/25"}`} />
              )}
              {t(`workflow.${s}`)}
            </span>
            {i < WORKFLOW_STAGES.length - 1 && <span className="h-px w-3 bg-white/15" aria-hidden />}
          </li>
        );
      })}
    </ol>
  );
}
