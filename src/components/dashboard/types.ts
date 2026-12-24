import type { AiSignal } from "@/data/materials";

/** `null` means the underlying query failed (e.g. DB unavailable) — render "—". */
export type Count = number | null;

export type DashboardStats = {
  alertCount: Count;
  openRfqCount: Count;
  favoriteCount: Count;
  unreadNotifications: Count;
};

export type MaterialSummary = {
  id: string;
  name: string;
  symbol: string;
  currentPrice: number;
  unit: string;
  dailyChange: number;
  signal: AiSignal;
  history: number[];
};

export type DashboardUser = {
  name: string;
  email: string;
  company?: string | null;
  firstName?: string | null;
};

export type RfqStatus = "open" | "submitted" | "quoted" | "closed" | "expired" | "cancelled";

export type RecentRfq = {
  id: string;
  publicRef: string | null;
  productName: string;
  quantity: string;
  destination: string | null;
  supplierName: string | null;
  status: RfqStatus;
  quoteCount: number;
  createdAt: string;
};

export type ConversationStatus =
  | "inquiry"
  | "negotiation"
  | "sample_sent"
  | "order_in_progress"
  | "completed";

export type RecentConversation = {
  id: string;
  supplierName: string;
  subject: string | null;
  status: ConversationStatus;
  lastMessageAt: string;
  unread: boolean;
};
