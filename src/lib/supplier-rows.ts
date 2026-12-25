// Fault-tolerant reads of the Supplier table.
//
// Prisma rejects a whole result set when a single row cannot be decoded (for
// example a NULL in a column the schema calls required, which the additive
// schema repair can leave behind on a populated table). One bad row then hides
// every supplier. These readers use the normal Prisma query first and, only if
// it fails, re-read the table with plain SQL in small pages, filling required
// blanks with safe defaults. A row that still cannot be read is skipped and
// logged by id. Nothing here writes to the database.

import type { Supplier as SupplierRow } from "@prisma/client";
import { prisma } from "@/lib/prisma";

const PAGE_SIZE = 200;

const REQUIRED_DEFAULTS = {
  name: "",
  industry: "Industrial Equipment",
  location: "Global",
  products: "[]",
  deliveryRegions: "[]",
  moq: "Contact for MOQ",
  verified: false,
  reliabilityScore: 0,
  // An unknown moderation state must never make a row public.
  verificationStatus: "pending",
  images: "[]",
  certificationImages: "[]",
  certifications: "[]",
  marketplaceStatus: "LISTED",
  industriesServed: "[]",
  materials: "[]",
} as const;

const message = (err: unknown) => (err instanceof Error ? err.message : String(err)).slice(0, 500);

export function repairSupplierRow(raw: Record<string, unknown>): SupplierRow {
  const row: Record<string, unknown> = { ...raw };
  for (const [key, value] of Object.entries(REQUIRED_DEFAULTS)) row[key] ??= value;
  if (!String(row.name).trim()) row.name = String(row.id);
  const epoch = new Date(0);
  row.createdAt ??= row.lastUpdated ?? epoch;
  row.updatedAt ??= row.lastUpdated ?? row.createdAt;
  row.lastUpdated ??= row.updatedAt;
  return row as SupplierRow;
}

async function readIds(ids: string[]): Promise<SupplierRow[]> {
  try {
    const rows = await prisma.$queryRaw<Record<string, unknown>[]>`
      SELECT * FROM "Supplier" WHERE "id" = ANY(${ids})`;
    return rows.map(repairSupplierRow);
  } catch (err) {
    if (ids.length === 1) {
      console.error(`[supplier-rows] skipped unreadable supplier "${ids[0]}": ${message(err)}`);
      return [];
    }
    const mid = Math.ceil(ids.length / 2);
    return [...(await readIds(ids.slice(0, mid))), ...(await readIds(ids.slice(mid)))];
  }
}

/** Every supplier row, in no particular order. Throws only if the table itself is unreadable. */
export async function readAllSupplierRows(): Promise<SupplierRow[]> {
  try {
    return await prisma.supplier.findMany();
  } catch (err) {
    console.error(`[supplier-rows] full read failed, reading in pages: ${message(err)}`);
  }
  const ids = (await prisma.$queryRaw<{ id: string }[]>`SELECT "id" FROM "Supplier" ORDER BY "id"`).map((r) => r.id);
  // An outage part-way through must not look like a directory of bad rows.
  const rows: SupplierRow[] = [];
  for (let i = 0; i < ids.length; i += PAGE_SIZE) {
    const page = ids.slice(i, i + PAGE_SIZE);
    const read = await readIds(page);
    if (read.length === 0) throw new Error("Supplier table became unreadable");
    rows.push(...read);
  }
  return rows;
}

/** One supplier row, or null when it does not exist. Throws if it cannot be read. */
export async function readSupplierRow(id: string): Promise<SupplierRow | null> {
  try {
    return await prisma.supplier.findUnique({ where: { id } });
  } catch (err) {
    console.error(`[supplier-rows] read of "${id}" failed, using plain SQL: ${message(err)}`);
    const rows = await prisma.$queryRaw<Record<string, unknown>[]>`
      SELECT * FROM "Supplier" WHERE "id" = ${id} LIMIT 1`;
    return rows[0] ? repairSupplierRow(rows[0]) : null;
  }
}
