import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

type Raw = Record<string, unknown> & { id: string };
let table: Raw[] = [];
let unreadable = new Set<string>();
let rejectWrites = false;
let databaseDown = false;

const REQUIRED = ["name", "industry", "location", "products", "deliveryRegions", "moq", "reliabilityScore"];
const decode = (r: Raw) => {
  if (REQUIRED.some((k) => r[k] == null)) throw new Error(`Error converting field of ${r.id}`);
  return r;
};

vi.mock("@/lib/prisma", () => ({
  prisma: {
    supplier: {
      findMany: async (args?: { where?: { id?: { in: string[] } }; select?: object }) => {
        if (databaseDown) throw new Error("down");
        const ids = args?.where?.id?.in;
        const found = ids ? table.filter((r) => ids.includes(r.id)) : table;
        return args?.select ? found.map((r) => ({ id: r.id })) : found.map(decode);
      },
      findUnique: async ({ where }: { where: { id: string } }) => {
        if (databaseDown) throw new Error("down");
        const r = table.find((x) => x.id === where.id);
        return r ? decode(r) : null;
      },
      upsert: async ({ where, create, update }: { where: { id: string }; create: Raw; update: object }) => {
        if (databaseDown || rejectWrites) throw new Error("write refused");
        const r = table.find((x) => x.id === where.id);
        if (r) Object.assign(r, update);
        else table.push({ ...create });
        return { id: where.id };
      },
    },
    $queryRaw: async (sql: TemplateStringsArray, ...values: unknown[]) => {
      if (databaseDown) throw new Error("down");
      if (sql.join("").includes('SELECT "id"')) return table.map((r) => ({ id: r.id }));
      const ids = Array.isArray(values[0]) ? (values[0] as string[]) : [values[0] as string];
      const bad = ids.find((id) => unreadable.has(id));
      if (bad) throw new Error(`cannot read ${bad}`);
      return table.filter((r) => ids.includes(r.id));
    },
  },
}));

import { readAllSupplierRows } from "@/lib/supplier-rows";
import { getAdminSupplier, listAdminSuppliers, saveSuppliers, setVerification } from "@/lib/suppliers-store";
import { getFallbackSupplierIds, getSuppliersFromDb, invalidateCatalogCache } from "@/lib/data-service";

const good = (id: string, extra: object = {}): Raw => ({
  id,
  name: `Row ${id}`,
  industry: "Metal",
  location: "Casablanca, Morocco",
  products: '["Tubes"]',
  deliveryRegions: "[]",
  moq: "1 t",
  reliabilityScore: 80,
  verificationStatus: "pending",
  createdAt: new Date("2026-12-24"),
  updatedAt: new Date("2026-12-24"),
  ...extra,
});

describe("supplier reads and saves with bad rows in the table", () => {
  beforeEach(() => {
    vi.stubEnv("DATABASE_URL", "postgres://test");
    vi.spyOn(console, "error").mockImplementation(() => {});
    invalidateCatalogCache();
    unreadable = new Set();
    rejectWrites = databaseDown = false;
    table = Array.from({ length: 450 }, (_, i) => good(`s-${i}`));
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("lists every supplier when one row has blanks in required columns", async () => {
    table.push(good("blank", { name: null, products: null, moq: null, verificationStatus: null }));
    const listed = await listAdminSuppliers();
    expect(listed).toHaveLength(451);
    expect(listed.find((s) => s.id === "blank")).toMatchObject({ name: "blank", products: [], verificationStatus: "pending" });
    expect((await getAdminSupplier("blank"))?.moq).toBe("Contact for MOQ");
  });

  it("skips only the row that cannot be read at all, and logs its id", async () => {
    table.push(good("null-name", { name: null }));
    unreadable.add("s-7");
    const ids = (await readAllSupplierRows()).map((r) => r.id);
    expect(ids).toHaveLength(450);
    expect(ids).not.toContain("s-7");
    expect(vi.mocked(console.error).mock.calls.flat().join("\n")).toContain('"s-7"');
  });

  it("shows a verified import publicly, hides pending ones and keeps the built-in directory", async () => {
    table.push(good("blank", { name: null }), good("approved-import", { verificationStatus: "verified" }));
    const ids = new Set((await getSuppliersFromDb()).map((s) => s.id));
    expect(ids.has("approved-import")).toBe(true);
    expect(ids.has("s-1")).toBe(false);
    expect(ids.has("blank")).toBe(false);
    expect(ids.has("foliflex-wires-cables-delhi")).toBe(true);
    expect(getFallbackSupplierIds().filter((id) => ids.has(id)).length).toBeGreaterThan(600);
  });

  it("never overwrites an existing supplier when duplicates are skipped", async () => {
    table.push(good("blank", { name: null }));
    const res = await saveSuppliers([{ id: "s-3", name: "Someone Else" }, { id: "brand-new", name: "Brand New" }]);
    expect(res.saved.map((s) => s.id)).toEqual(["brand-new"]);
    expect(res.skippedDuplicates[0]).toMatchObject({ existingId: "s-3", reason: "id" });
    expect(table.find((r) => r.id === "s-3")!.name).toBe("Row s-3");
  });

  it("reports refused writes instead of keeping them in memory", async () => {
    rejectWrites = true;
    const res = await saveSuppliers([{ id: "refused", name: "Refused" }]);
    expect(res.saved).toEqual([]);
    expect(res.failed.map((s) => s.id)).toEqual(["refused"]);
    expect(await getAdminSupplier("refused")).toBeNull();
    await expect(setVerification("s-1", "verified")).rejects.toThrow("not saved");
  });

  it("saves nothing when existing suppliers cannot be checked", async () => {
    databaseDown = true;
    await expect(saveSuppliers([{ id: "x", name: "X" }])).rejects.toThrow("nothing was saved");
  });
});
