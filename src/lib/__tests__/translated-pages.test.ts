// Pricing, Mate AI and Materials text in every language.

import { gatherBlocks } from "@/lib/ai/aiService";
import { readFileSync } from "node:fs";
import path from "node:path";
import { createTranslator } from "next-intl";
import { describe, expect, it } from "vitest";
import { MATERIAL_CATALOG, getCatalogMaterial } from "@/data/material-catalog";
import { PRICE_CATEGORIES } from "@/data/price-categories";
import { routing } from "@/i18n/routing";
import type { AiResponse } from "@/lib/ai/aiService";
import { KNOWN_TEXT, loadMateCopy, localizeAnswer, sayKnown } from "@/lib/ai/mate-copy";
import { parseRequirement } from "@/lib/ai/requirement-parser";
import { buildSourcingPlan } from "@/lib/ai/sourcing-plan";
import { PLANS } from "@/lib/billing";
import type { MaterialCopy } from "@/lib/material-copy";
import { planCopy } from "@/lib/plan-copy";
import en from "../../../messages/en.json";

const others = routing.locales.filter((l) => l !== "en");
const read = (file: string) => JSON.parse(readFileSync(path.resolve(__dirname, "../../../messages", file), "utf8"));

function keys(node: unknown, prefix = ""): string[] {
  if (typeof node !== "object" || node === null) return [prefix];
  return Object.entries(node).flatMap(([k, v]) => keys(v, `${prefix}.${k}`));
}

describe("English source text", () => {
  it("matches the plans in billing.ts", () => {
    const t = createTranslator({ locale: "en", messages: en, namespace: "plans" });
    for (const plan of PLANS) {
      const copy = planCopy(t, plan.id);
      expect([copy.audience, copy.description]).toEqual([plan.audience, plan.description]);
      expect(copy.features.map((f) => f.text)).toEqual(plan.features);
    }
  });

  it("matches the sentences the server writes", () => {
    expect(en.mateWorkspace.known).toEqual(KNOWN_TEXT);
  });
});

describe.each(others)("%s", (locale) => {
  it("has all Pricing, Mate AI and Materials text", () => {
    const messages = read(`${locale}.json`);
    for (const section of ["plans", "mateWorkspace", "materialsPage"] as const) {
      expect(keys(messages[section]).sort(), section).toEqual(keys(en[section]).sort());
    }
  });

  it("has every material fact and filter", () => {
    const copy = read(`materials/${locale}.json`) as MaterialCopy;
    for (const m of MATERIAL_CATALOG) {
      const facts = copy.materials[m.id];
      expect(facts?.name && facts.summary, m.id).toBeTruthy();
      for (const list of ["properties", "applications", "priceDrivers", "manufacturingNotes"] as const) {
        expect(facts[list], `${m.id}.${list}`).toHaveLength(m[list].length);
      }
      expect(facts.grades, `${m.id}.grades`).toHaveLength(m.grades?.length ?? 0);
      for (const a of m.alternatives) if (!getCatalogMaterial(a)) expect(copy.other[a], a).toBeTruthy();
    }
    for (const c of PRICE_CATEGORIES) expect(copy.categories[c.id], c.id).toBeTruthy();
  });

  it("translates Mate's own sentences and keeps the facts in them", async () => {
    const copy = await loadMateCopy(locale);
    const rated = sayKnown("Rated 4.5/5 from 120 public reviews", copy);
    expect(rated).not.toContain("public reviews");
    expect(rated).toContain("4.5");
    expect(rated).toContain("120");
    expect(sayKnown("Based in Pune, India", copy)).toContain("Pune, India");
    expect(sayKnown("Something the server never says", copy)).toBe("Something the server never says");

    const plan = buildSourcingPlan(parseRequirement("I need 10 tons of steel delivered to San Diego"), 3, copy);
    expect(plan).toHaveLength(8);
    const text = plan.map((s) => s.title + s.detail).join(" ");
    expect(text).not.toMatch(/mateWorkspace|plan\.|\{\w+\}/);
    expect(text).toContain("San Diego");
  });
});

it("translates an answer without losing links or the product a supplier lists", async () => {
  const copy = await loadMateCopy("zh");
  const answer = {
    reply: "",
    requirement: { materials: ["Steel"] },
    blocks: [
      { type: "supplier_matches", matches: [{ supplier: { id: "a" }, reasons: ["Matches: Steel, plate", "Lists Rebar"], gaps: ["No public rating yet"] }] },
      { type: "price_comparison", rows: [{ id: "steel", name: "Steel" }] },
    ],
  } as unknown as AiResponse;
  const out = localizeAnswer(answer, copy);
  const steel = copy.materials!.materials.steel.name;
  expect(out.requirement.materials).toEqual([steel]);
  expect(out.blocks[1]).toMatchObject({ rows: [{ id: "steel", name: steel }] });
  const [match] = (out.blocks[0] as Extract<AiResponse["blocks"][number], { type: "supplier_matches" }>).matches;
  expect(match.listed).toContain("Rebar");
  expect(match.reasons[0]).toContain(steel);
});

describe("steel pipe suppliers in India, asked in each language", () => {
  it.each([
    ["en", "Find steel pipe suppliers in India"],
    ["fr", "Trouver des fournisseurs de tubes en acier en Inde"],
    ["es", "Buscar proveedores de tubos de acero en India"],
    ["de", "Stahlrohr-Lieferanten in Indien finden"],
    ["it", "Trova fornitori di tubi in acciaio in India"],
    ["pt", "Encontrar fornecedores de tubos de aço na Índia"],
    ["nl", "Zoek leveranciers van stalen buizen in India"],
    ["tr", "Hindistan'da çelik boru tedarikçileri bul"],
    ["ar", "ابحث عن موردي أنابيب الصلب في الهند"],
    ["hi", "भारत में स्टील पाइप सप्लायर खोजें"],
    ["ja", "インドの鋼管サプライヤーを探して"],
    ["ko", "인도의 강관 공급업체 찾기"],
    ["zh", "查找印度的钢管供应商"],
  ])("%s", async (_, question) => {
    const req = parseRequirement(question);
    expect(req.materials.map((m) => m.id)).toEqual(["steel"]);
    expect(req.country).toBe("India");
    const { matches } = await gatherBlocks(req, await loadMateCopy("en"));
    expect(matches.slice(0, 3).map((m) => m.supplier.category)).toEqual(Array(3).fill("Tubes & Pipes"));
  });

  it("does not read stainless as carbon steel too", () => {
    for (const q of ["不锈钢管", "ステンレス鋼管", "أنابيب الصلب المقاوم للصدأ", "tubi in acciaio inossidabile", "स्टेनलेस स्टील पाइप"]) {
      expect(parseRequirement(q).materials.map((m) => m.id), q).toEqual(["stainless-steel"]);
    }
  });
});
