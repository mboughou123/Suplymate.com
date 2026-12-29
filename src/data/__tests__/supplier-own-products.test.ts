import { beforeEach, describe, expect, it, vi } from "vitest";
import { outscraperSuppliers } from "@/data/outscraper-suppliers";
import { packSuppliers } from "@/data/pack-catalog";
import { SUPPLIER_OWN_PRODUCTS, withOwnProducts } from "@/data/supplier-own-products";
import type { Supplier } from "@/data/suppliers";
import { supplierTags } from "@/lib/category-filters";
import { getSuppliersFromDb, getSupplierById, invalidateCatalogCache } from "@/lib/data-service";
import { isTemplateProductList, sourcedProductNames } from "@/lib/sourced-facts";

const db = vi.hoisted(() => ({ rows: [] as unknown[] }));
vi.mock("@/lib/supplier-rows", () => ({
  readAllSupplierRows: async () => db.rows,
  readSupplierRow: async () => null,
}));

const byId = new Map<string, Supplier>([...outscraperSuppliers, ...packSuppliers].map((s) => [s.id, s]));
const entries = Object.entries(SUPPLIER_OWN_PRODUCTS);

describe("products read on the suppliers' own websites", () => {
  beforeEach(() => invalidateCatalogCache());

  it("covers listed suppliers with the default product list, or adds to a real list", () => {
    for (const [id, own] of entries) {
      const supplier = byId.get(id);
      expect(supplier, id).toBeDefined();
      expect(isTemplateProductList(supplier!.products, supplier!.category), id).toBe(!own.adds);
    }
  });

  it("holds tidy names and the page they come from", () => {
    for (const [id, { products, source }] of entries) {
      expect(source, id).toMatch(/^https?:\/\//);
      expect(products.length, id).toBeGreaterThan(0);
      expect(products.length, id).toBeLessThanOrEqual(20);
      expect(new Set(products.map((p) => p.toLowerCase())).size, id).toBe(products.length);
      for (const p of products) {
        expect(p, id).toBe(p.trim());
        expect(p.length, `${id}: ${p}`).toBeLessThanOrEqual(80);
        expect(p, id).not.toMatch(/[<>]|https?:|\s{2}/);
      }
    }
  });

  it("replaces a default list and leaves a real list alone", () => {
    const [id, own] = entries.find(([, e]) => !e.adds)!;
    const supplier = byId.get(id)!;
    expect(withOwnProducts(supplier).products).toEqual(own.products);
    const edited = { ...supplier, products: ["Our own valve"] };
    expect(withOwnProducts(edited)).toBe(edited);
  });

  it("completes a real list once and keeps the imported one for ranking", () => {
    const supplier = byId.get("ssab")!;
    const once = withOwnProducts(supplier);
    expect(once.products).toEqual([...supplier.products, ...SUPPLIER_OWN_PRODUCTS.ssab.products]);
    expect(once.importedProducts).toEqual(supplier.products);
    expect(withOwnProducts(once)).toBe(once);
  });

  it("keeps the added names for a supplier the picture catalogue describes", async () => {
    const pack = byId.get("ssab")!;
    db.rows = [];
    const listed = (await getSuppliersFromDb()).find((s) => s.id === "ssab")!;
    expect(listed.products).toEqual([...pack.products, ...SUPPLIER_OWN_PRODUCTS.ssab.products]);
    expect(listed.importedProducts).toEqual(pack.products);
    expect(supplierTags(listed).flat()).toContain("metals/steel/plate/weathering");
  });

  it("shows them in the directory, on the profile and in the filters", async () => {
    const known = entries.find(([key]) => key.startsWith("swastico"))![0];
    const listed = (await getSuppliersFromDb()).find((s) => s.id === known)!;
    expect(sourcedProductNames(listed)).toContain("Stainless Steel Sanitary Tubes");
    expect(sourcedProductNames((await getSupplierById(known))!)).toEqual(sourcedProductNames(listed));
    expect(supplierTags(listed).flat().some((t) => t.startsWith("pipes/"))).toBe(true);
  });
});
