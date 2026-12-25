// Figures for the buyer dashboard. Everything is derived from the buyer's own
// records; nothing is estimated, and missing data stays missing.

export type DashboardQuote = {
  rfqId: string;
  supplierName: string;
  status: string;
  currency: string;
  subtotal: number | null;
  validUntil: Date | null;
};

const DAY = 86_400_000;

/** Submitted and still valid: the buyer can accept it. */
export function awaitingDecision(quotes: DashboardQuote[], now = Date.now()): DashboardQuote[] {
  return quotes.filter((q) => q.status === "submitted" && (!q.validUntil || q.validUntil.getTime() >= now));
}

export type QuoteValue = {
  currency: string;
  accepted: number;
  pending: number;
  total: number;
  /** Whole percent of the total that is accepted. */
  acceptedShare: number;
  /** Priced quotes left out because they are in another currency. */
  otherCurrencies: number;
};

/** Totals in the currency used most. Currencies are never added together. */
export function quoteValue(quotes: DashboardQuote[], now = Date.now()): QuoteValue | null {
  const pendingQuotes = new Set(awaitingDecision(quotes, now));
  const priced = quotes.filter((q) => q.subtotal !== null && (q.status === "accepted" || pendingQuotes.has(q)));
  if (!priced.length) return null;

  const counts = new Map<string, number>();
  for (const q of priced) counts.set(q.currency, (counts.get(q.currency) ?? 0) + 1);
  const currency = [...counts].sort((a, b) => b[1] - a[1])[0][0];
  const same = priced.filter((q) => q.currency === currency);
  const sum = (list: DashboardQuote[]) => list.reduce((n, q) => n + (q.subtotal ?? 0), 0);
  const accepted = sum(same.filter((q) => q.status === "accepted"));
  const total = sum(same);
  return {
    currency,
    accepted,
    pending: total - accepted,
    total,
    acceptedShare: total ? Math.round((accepted / total) * 100) : 0,
    otherCurrencies: priced.length - same.length,
  };
}

export type SupplierShare = { id: string | null; name: string; requests: number; share: number };

/** The suppliers a buyer works with: most requested first, then saved ones. */
export function supplierShares(
  requests: { supplierId: string | null; supplierName: string | null }[],
  saved: { supplierId: string; supplierName: string }[],
  limit = 4,
): SupplierShare[] {
  const byKey = new Map<string, SupplierShare>();
  const named = requests.filter((r) => r.supplierName);
  for (const r of named) {
    const key = r.supplierId ?? r.supplierName!;
    const row = byKey.get(key) ?? { id: r.supplierId, name: r.supplierName!, requests: 0, share: 0 };
    row.requests += 1;
    byKey.set(key, row);
  }
  for (const s of saved) {
    if (!byKey.has(s.supplierId)) byKey.set(s.supplierId, { id: s.supplierId, name: s.supplierName, requests: 0, share: 0 });
  }
  return [...byKey.values()]
    .map((r) => ({ ...r, share: named.length ? Math.round((r.requests / named.length) * 100) : 0 }))
    .sort((a, b) => b.requests - a.requests)
    .slice(0, limit);
}

export type Insight =
  | { kind: "expiring"; supplier: string; days: number; href: string }
  | { kind: "review"; count: number; href: string }
  | { kind: "price"; material: string; change: string; href: string }
  | { kind: "start"; href: string };

/** The one thing worth doing next, most urgent first. */
export function nextInsight(
  quotes: DashboardQuote[],
  materials: { id: string; name: string; dailyChange: number }[],
  now = Date.now(),
): Insight {
  const open = awaitingDecision(quotes, now);
  const expiring = open
    .filter((q) => q.validUntil && q.validUntil.getTime() - now <= 7 * DAY)
    .sort((a, b) => a.validUntil!.getTime() - b.validUntil!.getTime())[0];
  if (expiring) {
    return {
      kind: "expiring",
      supplier: expiring.supplierName,
      days: Math.ceil((expiring.validUntil!.getTime() - now) / DAY),
      href: `/rfqs/${expiring.rfqId}`,
    };
  }
  if (open.length) {
    return { kind: "review", count: new Set(open.map((q) => q.rfqId)).size, href: open.length === 1 ? `/rfqs/${open[0].rfqId}` : "/rfqs" };
  }
  const mover = [...materials].sort((a, b) => Math.abs(b.dailyChange) - Math.abs(a.dailyChange))[0];
  if (mover && Math.abs(mover.dailyChange) >= 1) {
    const change = `${mover.dailyChange > 0 ? "+" : ""}${mover.dailyChange.toFixed(1)}%`;
    return { kind: "price", material: mover.name, change, href: `/materials?m=${encodeURIComponent(mover.id)}` };
  }
  return { kind: "start", href: "/suppliers" };
}
