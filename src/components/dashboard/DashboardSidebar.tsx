"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import {
  LayoutDashboard,
  Factory,
  Package,
  Sparkles,
  MessageSquare,
  TrendingUp,
  Heart,
  Settings,
  FileText,
  ChevronLeft,
  ChevronRight,
  X,
  type LucideIcon, Users } from "lucide-react";

type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
};

type Props = {
  open: boolean;
  collapsed: boolean;
  onClose: () => void;
  onToggleCollapse: () => void;
};

export default function DashboardSidebar({
  open,
  collapsed,
  onClose,
  onToggleCollapse,
}: Props) {
  const pathname = usePathname();
  const nav = useTranslations("navigation");
  const settings = useTranslations("settings");
  const rfqs = useTranslations("rfqs");
  const common = useTranslations("common");

  const NAV: NavItem[] = [
    { href: "/dashboard", label: nav("dashboard"), icon: LayoutDashboard },
    { href: "/ai-assistant", label: nav("aiAssistant"), icon: Sparkles },
    { href: "/rfqs", label: rfqs("title"), icon: FileText },
    { href: "/messages", label: nav("messages"), icon: MessageSquare },
    { href: "/suppliers", label: nav("suppliers"), icon: Factory },
    { href: "/products", label: nav("products"), icon: Package },
    { href: "/materials", label: nav("materials"), icon: TrendingUp },
    { href: "/network", label: nav("network"), icon: Users },
    { href: "/saved", label: nav("saved"), icon: Heart },
    { href: "/settings", label: settings("title"), icon: Settings },
  ];

  const inner = (collapsed: boolean) => (
    <div className="flex h-full flex-col">
      <div className={`flex items-center justify-between gap-2 p-3 ${collapsed ? "flex-col" : ""}`}>
        <Link href="/" className="flex items-center gap-2.5 overflow-hidden">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-b from-cyan-glow to-cyan text-lg font-bold text-white">
            S
          </span>
          {!collapsed && (
            <span className="font-display text-sm font-bold text-ink">
              {nav("brandSuply")}
              <span className="gradient-text">{nav("brandMate")}</span>
            </span>
          )}
        </Link>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1.5 text-ink-dim transition hover:bg-slate-100 lg:hidden"
          aria-label={common("close")}
        >
          <X className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={onToggleCollapse}
          className="hidden rounded-lg p-1.5 text-ink-dim transition hover:bg-slate-100 lg:block"
          aria-label={collapsed ? common("showMore") : common("showLess")}
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </button>
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto p-3">
        {NAV.map((item, index) => {
          const active =
            pathname === item.href ||
            (item.href !== "/dashboard" && pathname.startsWith(`${item.href}/`));
          return (
            <Link
              key={`${item.href}-${index}`}
              href={item.href}
              onClick={onClose}
              title={item.label}
              aria-label={item.label}
              aria-current={active ? "page" : undefined}
              className={`group relative flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors ${
                active
                  ? "bg-white text-ink shadow-sm"
                  : "text-ink-muted hover:bg-white/60 hover:text-ink"
              }`}
            >
              <item.icon
                className={`h-5 w-5 shrink-0 ${collapsed ? "mx-auto" : ""} ${active ? "text-cyan" : "text-ink-muted"}`}
                aria-hidden
              />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {!collapsed && (
        <div className="border-t border-slate-100 p-4">
          <Link
            href="/settings/subscription"
            onClick={onClose}
            className="block rounded-lg border border-slate-200 bg-white px-3 py-2.5 transition hover:border-cyan/30 hover:bg-cyan-soft"
          >
            <p className="text-[11px] font-semibold text-ink">{nav("pricing")}</p>
            <p className="text-[10px] text-ink-dim">{common("learnMore")}</p>
          </Link>
        </div>
      )}
    </div>
  );

  return (
    <>
      <aside
        className={`sticky top-3 m-3 hidden h-[calc(100vh-1.5rem)] shrink-0 rounded-3xl bg-[#EEF5FC] shadow-[0_1px_2px_rgba(11,46,79,0.05)] transition-[width] duration-300 lg:block ${
          collapsed ? "w-[68px]" : "w-60"
        }`}
      >
        {inner(collapsed)}
      </aside>

      {open && (
        <>
          <div
            className="fixed inset-0 z-40 bg-ink/30 lg:hidden"
            onClick={onClose}
          />
          <aside className="fixed inset-y-0 left-0 z-50 w-72 bg-[#EEF5FC] lg:hidden">
            {inner(false)}
          </aside>
        </>
      )}
    </>
  );
}
