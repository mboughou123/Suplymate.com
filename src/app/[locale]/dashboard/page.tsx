import { localeRedirect } from "@/i18n/redirect";
import { getLocale, getTranslations } from "next-intl/server";
import type { Metadata } from "next";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getMaterialsFromDb, getSuppliersFromDb } from "@/lib/data-service";
import { isSupplierRole } from "@/lib/roles";
import DashboardShell from "@/components/dashboard/DashboardShell";
import LatestRequests from "@/components/dashboard/LatestRequests";
import MarketTrendsSection from "@/components/dashboard/MarketTrendsSection";
import MatePanel from "@/components/dashboard/MatePanel";
import QuoteValueCard from "@/components/dashboard/QuoteValueCard";
import RecentConversations from "@/components/dashboard/RecentConversations";
import StatStrip from "@/components/dashboard/StatStrip";
import SupplierMap from "@/components/dashboard/SupplierMap";
import SuppliersPanel, { type SupplierRow } from "@/components/dashboard/SuppliersPanel";
import { getCatalogNames } from "@/lib/catalog-names";
import { nextInsight, quoteValue, supplierShares } from "@/lib/dashboard";
import type {
  ConversationStatus,
  RecentConversation,
  RecentRfq,
  RfqStatus,
} from "@/components/dashboard/types";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "dashboard" });
  const meta = await getTranslations({ locale, namespace: "metadata" });
  return {
    title: meta("titleTemplate", { title: t("title") }),
    description: t("welcomeSubtitle"),
  };
}

/** Run a query; `null` (not 0) when it fails so the UI can show "—". */
async function safe<T>(fn: () => Promise<T>): Promise<T | null> {
  try {
    return await fn();
  } catch {
    return null;
  }
}

const RFQ_STATUSES: RfqStatus[] = ["open", "submitted", "quoted", "closed", "expired", "cancelled"];
const OPEN_RFQ_STATUSES: RfqStatus[] = ["open", "submitted", "quoted"];
const CONVERSATION_STATUSES: ConversationStatus[] = [
  "inquiry",
  "negotiation",
  "sample_sent",
  "order_in_progress",
  "completed",
];

function asRfqStatus(value: string): RfqStatus {
  return (RFQ_STATUSES as string[]).includes(value) ? (value as RfqStatus) : "open";
}

function asConversationStatus(value: string): ConversationStatus {
  return (CONVERSATION_STATUSES as string[]).includes(value)
    ? (value as ConversationStatus)
    : "inquiry";
}

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) return await localeRedirect("/login");

  const userId = session.user.id;
  const [locale, t, names] = await Promise.all([getLocale(), getTranslations("dashboard"), getCatalogNames()]);

  const [
    alertCount,
    openRfqCount,
    favoriteCount,
    unreadNotifications,
    recentRfqRows,
    recentConversationRows,
    suppliers,
    materials,
    dbUser,
    quotes,
    requestSuppliers,
    savedSuppliers,
  ] = await Promise.all([
    safe(() => prisma.priceAlert.count({ where: { userId } })),
    safe(() =>
      prisma.rfq.count({ where: { buyerId: userId, status: { in: OPEN_RFQ_STATUSES } } }),
    ),
    safe(() => prisma.favoriteSupplier.count({ where: { userId } })),
    safe(() => prisma.notification.count({ where: { userId, readAt: null } })),
    safe(() =>
      prisma.rfq.findMany({
        where: { buyerId: userId },
        orderBy: { createdAt: "desc" },
        take: 2,
        select: {
          id: true,
          publicRef: true,
          productName: true,
          quantity: true,
          destination: true,
          supplierName: true,
          status: true,
          createdAt: true,
          _count: { select: { quotes: true } },
        },
      }),
    ),
    safe(() =>
      prisma.conversation.findMany({
        where: { buyerId: userId },
        orderBy: { lastMessageAt: "desc" },
        take: 4,
        select: {
          id: true,
          supplierName: true,
          subject: true,
          status: true,
          lastMessageAt: true,
          buyerLastReadAt: true,
        },
      }),
    ),
    getSuppliersFromDb(),
    getMaterialsFromDb(),
    safe(() =>
      prisma.user.findUnique({
        where: { id: userId },
        select: { company: true, firstName: true, role: true },
      }),
    ),
    safe(() =>
      prisma.supplierQuote.findMany({
        where: { rfq: { buyerId: userId }, status: { in: ["submitted", "accepted"] } },
        select: { rfqId: true, supplierName: true, status: true, currency: true, subtotal: true, validUntil: true },
      }),
    ),
    safe(() =>
      prisma.rfq.findMany({ where: { buyerId: userId }, select: { supplierId: true, supplierName: true } }),
    ),
    safe(() =>
      prisma.favoriteSupplier.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        select: { supplierId: true, supplierName: true },
      }),
    ),
  ]);

  // Suppliers have their own workspace.
  if (isSupplierRole(dbUser?.role ?? session.user.role)) {
    return await localeRedirect("/supplier-dashboard");
  }

  const recentRfqs: RecentRfq[] = (recentRfqRows ?? []).map((r) => ({
    id: r.id,
    publicRef: r.publicRef,
    productName: r.productName,
    quantity: r.quantity,
    destination: r.destination,
    supplierName: r.supplierName,
    status: asRfqStatus(r.status),
    quoteCount: r._count.quotes,
    createdAt: r.createdAt.toISOString(),
  }));

  const recentConversations: RecentConversation[] = (recentConversationRows ?? []).map((c) => ({
    id: c.id,
    supplierName: c.supplierName,
    subject: c.subject,
    status: asConversationStatus(c.status),
    lastMessageAt: c.lastMessageAt.toISOString(),
    unread: !c.buyerLastReadAt || c.lastMessageAt > c.buyerLastReadAt,
  }));

  const user = {
    name: session.user.name ?? "User",
    email: session.user.email ?? "",
    company: dbUser?.company ?? null,
    firstName: dbUser?.firstName ?? null,
  };
  const firstName = user.firstName || user.name.split(" ")[0] || user.name;

  const stats = {
    alertCount,
    openRfqCount,
    favoriteCount,
    unreadNotifications,
  };

  const materialSummaries = materials.map((m) => ({
    id: m.id,
    name: names.material(m.name),
    symbol: m.symbol,
    currentPrice: m.currentPrice,
    unit: m.unit,
    dailyChange: m.dailyChange,
    signal: m.signal,
    history: m.history,
  }));

  // The buyer's own suppliers, or the best of the directory until they have any.
  const byId = new Map(suppliers.map((s) => [s.id, s]));
  const everyOwn = supplierShares(requestSuppliers ?? [], savedSuppliers ?? [], Infinity);
  const own = everyOwn.length > 0;
  const toRow = (
    row: { id: string | null; name: string },
    requests: number | null,
    share: number,
  ): SupplierRow => {
    const s = row.id ? byId.get(row.id) : undefined;
    return {
      // Suppliers that left the directory have no page to open.
      id: s?.id ?? null,
      name: row.name,
      detail: [s && names.category(s.category ?? s.industry), s?.country && names.country(s.country)].filter(Boolean).join(" · "),
      logoUrl: s?.logoUrl ?? null,
      initials: row.name.slice(0, 2).toUpperCase(),
      requests,
      share,
    };
  };
  const supplierRows = own
    ? everyOwn.slice(0, 5).map((r) => toRow(r, r.requests, r.share))
    : suppliers.slice(0, 5).map((s) => toRow(s, null, 0));

  const countryCounts = new Map<string, number>();
  for (const s of own ? everyOwn.flatMap((r) => (r.id && byId.get(r.id)) || []) : suppliers) {
    if (s.country) countryCounts.set(s.country, (countryCounts.get(s.country) ?? 0) + 1);
  }
  const countries = [...countryCounts].map(([name, count]) => ({ name, count }));

  return (
    <DashboardShell
      user={user}
      unreadNotifications={unreadNotifications ?? 0}
      title={t("title")}
      subtitle={t("welcome", { name: firstName })}
    >
      <div className="mx-auto min-w-0 max-w-[1500px] space-y-3 sm:space-y-4">
        <StatStrip stats={stats} />
        <div className="grid min-w-0 gap-3 sm:gap-4 lg:grid-cols-2 xl:grid-cols-3">
          <div className="flex min-w-0 flex-col gap-3 sm:gap-4">
            <LatestRequests rfqs={recentRfqs} locale={locale} />
            <SupplierMap countries={countries.map((c) => ({ ...c, label: names.country(c.name) }))} own={own} />
          </div>
          <div className="flex min-w-0 flex-col gap-3 sm:gap-4">
            <QuoteValueCard value={quoteValue(quotes ?? [])} locale={locale} />
            <SuppliersPanel rows={supplierRows} own={own} insight={nextInsight(quotes ?? [], materialSummaries)} />
          </div>
          <div className="min-w-0 lg:col-span-2 xl:col-span-1">
            <MatePanel firstName={firstName} />
          </div>
        </div>
        <div className="grid min-w-0 gap-3 sm:gap-4 xl:grid-cols-3">
          <div className="min-w-0 xl:col-span-2">
            <MarketTrendsSection materials={materialSummaries} />
          </div>
          <RecentConversations conversations={recentConversations} locale={locale} />
        </div>
      </div>
    </DashboardShell>
  );
}
