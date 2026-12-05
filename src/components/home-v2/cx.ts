import s from "./hp.module.css";

/** Maps space-separated prototype class names to their CSS-module names. */
export function c(names: string): string {
  return names
    .split(/\s+/)
    .filter(Boolean)
    .map((n) => s[n] ?? n)
    .join(" ");
}

export const hp = s;
