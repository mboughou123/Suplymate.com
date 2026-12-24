import { PLAN_LIMITS, type PlanId } from "@/lib/billing";

/** `plans.<id>.features.<key>` in the message files, in display order. */
export const PLAN_FEATURE_KEYS: Record<PlanId, readonly string[]> = {
  free: ["browse", "results", "intro", "questions", "saved", "charts", "message"],
  basic: ["browse", "contacts", "questions", "charts", "saved", "alerts", "message", "comparisons"],
  premium: ["inherits", "questions", "history", "matching", "quotes", "reports", "team", "support"],
  enterprise: ["inherits", "users", "workflows", "api", "knowledge", "integrations", "security", "support"],
};

// Loose on purpose: keys are built from the plan id
type PlansTranslator = (key: any, values?: any) => string;

/** Plan text in the visitor's language. `t` is the translator for `plans`. */
export function planCopy(t: PlansTranslator, id: PlanId) {
  const limits = PLAN_LIMITS[id];
  const values = {
    results: limits.suppliersPerCategory ?? 0,
    questions: limits.aiQuestionsPerMonth ?? 0,
    saved: limits.savedSuppliers ?? 0,
    months: limits.priceHistoryMonths ?? 0,
  };
  return {
    audience: t(`${id}.audience`),
    description: t(`${id}.description`),
    features: PLAN_FEATURE_KEYS[id].map((key) => ({ key, text: t(`${id}.features.${key}`, values) })),
  };
}
