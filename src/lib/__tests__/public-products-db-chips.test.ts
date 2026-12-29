import { beforeEach, describe, expect, it, vi } from "vitest";

type Row = { id: string; category: string; name: string };
type Args = { where?: { category?: string; id?: { in: string[] } }; skip?: number; take?: number };

const db = vi.hoisted(() => ({ rows: [] as Row[], wheres: [] as Args["where"][] }));
const found = ({ where = {}, skip = 0, take }: Args = {}) => {
  db.wheres.push(where);
  return db.rows
    .filter((r) => (!where.category || r.category === where.category) && (!where.id || where.id.in.includes(r.id)))
    .slice(skip, take && skip + take);
};

vi.mock("@/lib/prisma", () => ({
  prisma: {
    scrapedProduct: { count: async (args?: Args) => found(args).length, findMany: async (args?: Args) => found(args) },
    supplier: { findMany: async () => [] },
    media: { findMany: async () => [] },
  },
}));

import { packProducts } from "@/data/pack-catalog";
import { productTags } from "@/lib/category-filters";
import { getPublicProductsPage, type PublicProductsQuery } from "@/lib/public-products";

const category = "Steel & Metals";
const type = "metals/steel/flat";
const list = (q: PublicProductsQuery) => getPublicProductsPage({ category, page: 1, pageSize: 60, ...q });

describe("public catalogue chips (database path)", () => {
  beforeEach(() => {
    db.rows = packProducts.map((p) => ({
      ...p,
      images: JSON.stringify(p.images),
      certifications: JSON.stringify(p.certifications),
      specifications: JSON.stringify(p.specifications),
      status: "approved",
      updatedAt: new Date(2026, 0, 1),
    }));
    db.wheres = [];
  });

  it("narrows the query to the products that carry the picked type", async () => {
    const wanted = db.rows.filter((r) => r.category === category && productTags(category, r.name).includes(type));
    const page = await list({ type });
    expect(page.total).toBe(wanted.length);
    expect(page.items.map((c) => c.id).sort()).toEqual(wanted.map((r) => r.id).sort());
    expect(page.categoryFilters!.types.map((o) => o.id)).toContain(type);
    expect(db.wheres.find((where) => where?.category && where.id)?.id?.in).toHaveLength(wanted.length);

    const second = await list({ type, page: 2, pageSize: 5 });
    expect(second.total).toBe(wanted.length);
    expect(second.items.map((c) => c.id)).toEqual(page.items.slice(5, 10).map((c) => c.id));
  });

  it("sends no id list while nothing is picked", async () => {
    const page = await list({});
    expect(page.total).toBe(db.rows.filter((r) => r.category === category).length);
    expect(page.categoryFilters!.types.length).toBeGreaterThan(0);
    const asked = db.wheres.filter((where) => where?.category === category);
    expect(asked.length).toBeGreaterThan(1);
    expect(asked.filter((where) => where?.id)).toEqual([]);
  });
});
