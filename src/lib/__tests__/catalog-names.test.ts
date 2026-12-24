import { readFileSync } from "fs";
import { expect, it } from "vitest";
import { INDUSTRIES } from "@/data/industries";
import { MATERIAL_CATALOG } from "@/data/material-catalog";
import { routing } from "@/i18n/routing";
import { countryCode } from "@/lib/ai/places";
import { CATEGORY_KEYS } from "@/lib/catalog-names";
import { getSuppliersFromDb } from "@/lib/data-service";
import { FINDER_NAMES } from "@/data/finder-names";
import { getSupplierFinderData } from "@/lib/supplier-finder-data";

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

it("has Chinese and Arabic for every city, product and worded certificate in the finder", async () => {
  const suppliers = (await getSupplierFinderData()).flatMap((c) => c.suppliers);
  const cities = suppliers.flatMap((s) => s.location.split(", ").slice(0, -1));
  // Three lower-case letters in a row means words, not a standard number.
  const certs = suppliers.flatMap((s) => s.certs.map((c) => c.name)).filter((n) => /[a-z]{3}/.test(n));
  const all = [...cities, ...suppliers.flatMap((s) => s.products), ...certs];
  expect(all.filter((name) => !FINDER_NAMES[name])).toEqual([]);
  expect(suppliers.flatMap((s) => s.products).filter((name) => !FINDER_NAMES[name].fr)).toEqual([]);
});
