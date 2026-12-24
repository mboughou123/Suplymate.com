import { describe, expect, it } from "vitest";
import { mapPosition } from "@/data/country-coords";
import { getSuppliersFromDb } from "@/lib/data-service";
import { nextInsight, quoteValue, supplierShares, type DashboardQuote } from "@/lib/dashboard";

const now = Date.UTC(2026, 11, 24);
const inDays = (n: number) => new Date(now + n * 86_400_000);
const quote = (q: Partial<DashboardQuote>): DashboardQuote => ({
  rfqId: "r1", supplierName: "Acme", status: "submitted", currency: "USD", subtotal: 100, validUntil: null, ...q,
});

describe("quoteValue", () => {
  it("splits accepted from waiting and never mixes currencies", () => {
    const v = quoteValue([
      quote({ status: "accepted", subtotal: 300 }),
      quote({ subtotal: 100 }),
      quote({ currency: "EUR", subtotal: 999 }),
      quote({ status: "declined", subtotal: 5000 }),
      quote({ validUntil: inDays(-1), subtotal: 5000 }),
    ], now);
    expect(v).toEqual({ currency: "USD", accepted: 300, pending: 100, total: 400, acceptedShare: 75, otherCurrencies: 1 });
  });

  it("is null, not zero, when nothing has a price", () => {
    expect(quoteValue([quote({ subtotal: null })], now)).toBeNull();
  });
});

describe("supplierShares", () => {
  it("ranks by requests and adds saved suppliers once", () => {
    const a = { supplierId: "a", supplierName: "A" };
    const b = { supplierId: "b", supplierName: "B" };
    const rows = supplierShares([a, a, a, b, { supplierId: null, supplierName: null }], [b, { supplierId: "c", supplierName: "C" }]);
    expect(rows.map((r) => [r.id, r.requests, r.share])).toEqual([["a", 3, 75], ["b", 1, 25], ["c", 0, 0]]);
  });
});

describe("nextInsight", () => {
  const steel = [{ id: "steel", name: "Steel", dailyChange: -2.4 }];
  it("puts expiring quotes before reviews, prices and getting started", () => {
    expect(nextInsight([quote({}), quote({ rfqId: "r2", validUntil: inDays(3) })], steel, now)).toMatchObject({ kind: "expiring", days: 3, href: "/rfqs/r2" });
    expect(nextInsight([quote({})], steel, now)).toMatchObject({ kind: "review", count: 1 });
    expect(nextInsight([], steel, now)).toMatchObject({ kind: "price", change: "-2.4%" });
    expect(nextInsight([], [], now).kind).toBe("start");
  });
});

it("can place every supplier country on the map", async () => {
  const missing = new Set((await getSuppliersFromDb()).flatMap((s) => (s.country && !mapPosition(s.country) ? [s.country] : [])));
  expect([...missing]).toEqual([]);
});
