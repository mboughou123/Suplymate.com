import type { AiBlock, AiResponse, AiSource, OrbState, RequirementSummary } from "@/lib/ai/aiService";
import type { WorkflowStageId } from "@/lib/ai/sourcing-plan";

export type { AiBlock, AiResponse, AiSource, OrbState, RequirementSummary, WorkflowStageId };

export type ChatTurn = {
  id: string;
  role: "user" | "assistant";
  content: string;
  blocks?: AiBlock[];
  requirement?: RequirementSummary;
  source?: AiSource;
};

/** Engine status shown in the top bar. `note` is a short, secret-free reason. */
export type EngineState = { source: AiSource; note: string | null };

export type PanelTab = "matches" | "prices" | "materials" | "strategy";

export const glass =
  "rounded-2xl border border-white/10 bg-white/[0.06] backdrop-blur-xl shadow-[0_1px_0_rgba(255,255,255,0.05)_inset]";

/** Mate's navy backdrop, shared with the homepage Mate phone. */
export const MATE_BACKGROUND = "radial-gradient(130% 75% at 50% 16%, #14366A 0%, #0B1E3D 48%, #060E1F 100%)";

/** Small sky "routed to" chip, as in the Mate chat. */
export const mateChip =
  "inline-flex items-center gap-1.5 rounded-lg border border-sky-300/30 bg-sky-400/10 px-2.5 py-1 text-[11px] font-semibold text-sky-200";
