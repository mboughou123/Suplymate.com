/**
 * A stored price unit ("USD/ton", "Index pts") in the visitor's language.
 * `t` is the translator for `catalog.unit`. Units written the same everywhere
 * (kg, lb, oz, m²) are left as they are.
 */
export function unitLabel(unit: string, t: (key: "tonne" | "index") => string): string {
  if (unit === "Index pts") return t("index");
  return unit.replace(/\bton\b/, t("tonne"));
}
