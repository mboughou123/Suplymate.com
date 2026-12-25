import type { Material } from "@/data/materials";

const SIGNAL_KEYS = { "Buy now": "buy", Wait: "wait", Monitor: "monitor" } as const satisfies Record<Material["signal"], string>;

/** `materialsPage.signals.<key>` holds the label and the reason. */
export function signalKey(signal: string): (typeof SIGNAL_KEYS)[Material["signal"]] {
  return SIGNAL_KEYS[signal as Material["signal"]] ?? "monitor";
}
