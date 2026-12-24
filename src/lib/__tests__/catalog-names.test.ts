import { readFileSync } from "fs";
import { expect, it } from "vitest";
import { INDUSTRIES } from "@/data/industries";
import { MATERIAL_CATALOG } from "@/data/material-catalog";
import { routing } from "@/i18n/routing";
import { countryCode } from "@/lib/ai/places";
import { CATEGORY_KEYS } from "@/lib/catalog-names";
import { getSuppliersFromDb } from "@/lib/data-service";

it.each([...routing.locales])("%s names every category, industry and material", (locale) => {
  const { catalog } = JSON.parse(readFileSync(`messages/${locale}.json`, "utf8"));
  expect(Object.keys(catalog.category).sort()).toEqual(Object.values(CATEGORY_KEYS).sort());
  expect(Object.keys(catalog.industry).sort()).toEqual(INDUSTRIES.map((i) => i.id).sort());
  expect(Object.keys(catalog.material).sort()).toEqual(MATERIAL_CATALOG.map((m) => m.id).sort());
});

it("knows every category and country in the directory", async () => {
  const suppliers = await getSuppliersFromDb();
  expect([...new Set(suppliers.map((s) => s.category).filter((c) => c && !CATEGORY_KEYS[c]))]).toEqual([]);
  expect([...new Set(suppliers.map((s) => s.country).filter((c) => c && !countryCode(c)))]).toEqual([]);
});
