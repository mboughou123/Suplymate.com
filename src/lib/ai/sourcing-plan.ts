// The Suplymate sourcing workflow. Steps are the same for every buyer; the
// detail text adapts to the parsed requirement so beginners get a concrete plan.

import type { ParsedRequirement } from "@/lib/ai/requirement-parser";
import type { MateCopy } from "@/lib/ai/mate-copy";
import { localizeMaterial, materialName } from "@/lib/material-copy";

export type WorkflowStageId =
  | "requirement"
  | "material"
  | "discovery"
  | "price"
  | "delivery"
  | "matching"
  | "contact";

/** In order; labels are `mateWorkspace.workflow.<id>`. */
export const WORKFLOW_STAGES: readonly WorkflowStageId[] = [
  "requirement",
  "material",
  "discovery",
  "price",
  "delivery",
  "matching",
  "contact",
];

export type PlanStep = {
  n: number;
  title: string;
  detail: string;
  action?: { label: string; href: string };
};

export function stageForIntent(req: ParsedRequirement, hasMatches: boolean): WorkflowStageId {
  switch (req.intent) {
    case "material_info":
    case "material_substitute":
      return "material";
    case "price":
      return "price";
    case "delivery":
      return "delivery";
    case "compare_suppliers":
      return "matching";
    case "rfq":
      return "contact";
    case "find_suppliers":
      return hasMatches ? "matching" : "discovery";
    case "sourcing_plan":
      return req.materials.length ? "discovery" : "requirement";
    default:
      return "requirement";
  }
}

/** `copy` supplies the wording (see mate-copy.ts). */
export function buildSourcingPlan(req: ParsedRequirement, matchCount: number, copy: MateCopy): PlanStep[] {
  const { t } = copy;
  const name = (id: string) => materialName(id, copy.materials);
  const materials = req.materials.length
    ? req.materials.slice(0, 3).map((m) => name(m.id)).join(", ")
    : t("plan.anyMaterial");
  const quantity = req.quantity?.raw ?? t("plan.yourQuantity");
  const where = req.location ? t("plan.whereTo", { place: req.location }) : "";
  const first = req.materials[0] && localizeMaterial(req.materials[0], copy.materials);

  const steps: Omit<PlanStep, "n">[] = [
    { title: t("plan.requirements.title"), detail: t("plan.requirements.detail", { quantity, where }) },
    {
      title: t("plan.materials.title"),
      detail: first
        ? t("plan.materials.detail", {
            materials,
            grades: (first.grades ?? []).slice(0, 3).join("; ") || t("plan.materials.askGrade"),
            alternatives: first.alternatives.slice(0, 2).map(name).join(", "),
          })
        : t("plan.materials.detailUnknown"),
      action: { label: t("plan.materials.action"), href: "/materials" },
    },
    {
      title: t("plan.suppliers.title"),
      detail:
        matchCount > 0
          ? t("plan.suppliers.detail", { count: matchCount, materials })
          : t("plan.suppliers.detailNone", { materials, where }),
      action: { label: t("plan.suppliers.action"), href: "/suppliers" },
    },
    {
      title: t("plan.prices.title"),
      detail: t("plan.prices.detail"),
      action: { label: t("plan.prices.action"), href: "/materials" },
    },
    { title: t("plan.delivery.title"), detail: t("plan.delivery.detail", { where }) },
    { title: t("plan.contact.title"), detail: t("plan.contact.detail") },
    {
      title: t("plan.quotes.title"),
      detail: t("plan.quotes.detail"),
      action: { label: t("plan.quotes.action"), href: "/rfqs" },
    },
    { title: t("plan.select.title"), detail: t("plan.select.detail") },
  ];
  return steps.map((step, i) => ({ n: i + 1, ...step }));
}
