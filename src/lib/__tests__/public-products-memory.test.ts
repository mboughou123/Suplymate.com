import { describe, expect, it, vi } from "vitest";

// No database: every Prisma call throws, so the catalogue must be served from
// the in-memory path (curated pack products + legacy static catalogue).
vi.mock("@/lib/prisma", () => ({
  prisma: {
    scrapedProduct: {
      count: async () => {
        throw new Error("no database");
      },
      findMany: async () => {
        throw new Error("no database");
      },
    },
    supplier: {
      findMany: async () => {
        throw new Error("no database");
      },
    },
    media: {
      findMany: async () => {
        throw new Error("no database");
      },
    },
  },
}));

import { getPublicProductsPage, type PublicProductsQuery } from "@/lib/public-products";
import { productTags } from "@/lib/category-filters";
import { packProducts } from "@/data/pack-catalog";

describe("public catalogue (no-DB memory path)", () => {
  it("serves the curated pack products with their local photos", async () => {
    const page = await getPublicProductsPage({ page: 1, pageSize: 60 });
    const packIds = new Set(packProducts.map((p) => p.id));
    const packCards = page.items.filter((c) => packIds.has(c.id));
    expect(packCards.length).toBeGreaterThan(0);
    for (const card of packCards.filter((c) => c.hasRealPhoto)) {
      expect(card.imageUrl).toMatch(/^\/images\//);
    }
  });

  it("never renders an RFQ-only listing as $0.00", async () => {
    const rfq = packProducts.find((p) => p.basePrice == null);
    expect(rfq).toBeDefined();
    const page = await getPublicProductsPage({ page: 1, pageSize: 500, supplierId: rfq!.supplierId });
    const card = page.items.find((c) => c.id === rfq!.id);
    expect(card).toBeDefined();
    expect(card!.priceLabel).toBeNull();
  });

  it("hasPrice filter drops RFQ-only listings", async () => {
    const page = await getPublicProductsPage({ page: 1, pageSize: 500, hasPrice: true });
    expect(page.items.every((c) => c.priceLabel && !/\$0\.00/.test(c.priceLabel))).toBe(true);
  });

  it("narrows a category by type and attribute, and offers what is left", async () => {
    const list = (q: PublicProductsQuery = {}) =>
      getPublicProductsPage({ page: 1, pageSize: 500, category: "Steel & Metals", locale: "fr", ...q });
    const all = await list();
    const plates = await list({ type: "metals/steel/plate" });
    expect(plates.total).toBeGreaterThan(0);
    expect(plates.total).toBeLessThan(all.total);
    for (const card of plates.items) expect(productTags("Steel & Metals", card.name)).toContain("metals/steel/plate");
    expect(plates.categoryFilters?.types.find((o) => o.id === "metals/steel/plate")?.name).toBe("Tôles fortes");

    const attribute = plates.categoryFilters!.attributes[0]!.id;
    const narrowed = await list({ type: "metals/steel/plate", attributes: [attribute] });
    expect(narrowed.total).toBeGreaterThan(0);
    expect(narrowed.total).toBeLessThan(plates.total);
    const unknown = await list({ type: "metals/steel/plate", attributes: ["finish:nonsense"] });
    expect(unknown.total).toBe(plates.total);

    expect((await getPublicProductsPage({ category: "Machinery" })).categoryFilters).toBeNull();
    expect((await getPublicProductsPage({ type: "metals/steel/plate" })).categoryFilters).toBeNull();
  });
});
