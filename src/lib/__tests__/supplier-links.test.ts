import { beforeEach, describe, expect, it, vi } from "vitest";

type Row = Record<string, unknown> & { id: string; verificationStatus: string };
let rows: Row[] = [];
let failFullRead = false;

vi.mock("@/lib/prisma", () => ({
  prisma: {
    supplier: {
      findMany: async (args: { where?: { verificationStatus: { in: string[] } } }) => {
        if (args.where) return rows.filter((r) => args.where!.verificationStatus.in.includes(r.verificationStatus));
        if (failFullRead) throw new Error("read failed");
        return rows;
      },
      findUnique: async ({ where }: { where: { id: string } }) => rows.find((r) => r.id === where.id) ?? null,
    },
  },
}));

import { getFallbackSupplierIds, getSupplierById, getSuppliersFromDb, invalidateCatalogCache } from "@/lib/data-service";

const row = (id: string, verificationStatus: string): Row => ({
  id,
  verificationStatus,
  name: `Row ${id}`,
  industry: "Metal",
  location: "Delhi, India",
  products: "[]",
  deliveryRegions: "[]",
  moq: "1 t",
  reliabilityScore: 80,
});

const PENDING = "foliflex-wires-cables-delhi";
const REJECTED = "cemex-oficinas-corporativas-madrid";

describe("every listed supplier has a profile page", () => {
  beforeEach(() => {
    invalidateCatalogCache();
    failFullRead = false;
  });

  for (const mode of ["few rows", "many rows", "full read fails"] as const) {
    it(mode, async () => {
      const others = getFallbackSupplierIds().filter((id) => id !== PENDING && id !== REJECTED);
      rows = [row(PENDING, "pending"), row(REJECTED, "rejected"), row("scraped-unknown", "pending")];
      if (mode !== "few rows") rows.push(...others.slice(0, 100).map((id) => row(id, "pending")));
      failFullRead = mode === "full read fails";

      const listed = await getSuppliersFromDb();
      const dead: string[] = [];
      for (const s of listed) if (!(await getSupplierById(s.id))) dead.push(s.id);
      expect(dead).toEqual([]);

      const ids = new Set(listed.map((s) => s.id));
      expect(ids.has(PENDING)).toBe(true);
      // Takedowns and unreviewed imports stay out of both the list and the pages.
      for (const id of [REJECTED, "scraped-unknown"]) {
        expect(ids.has(id)).toBe(false);
        expect(await getSupplierById(id)).toBeNull();
      }
    });
  }
});
