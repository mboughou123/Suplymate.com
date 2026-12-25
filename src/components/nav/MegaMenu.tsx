"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import {
  Boxes,
  ChevronDown,
  Cog,
  Factory,
  HardHat,
  Layers,
  LineChart,
  Package,
  Ship,
  Stethoscope,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react";
import {
  SITE_NAV,
  navHrefPathname,
  type ListMenu,
  type NavIcon,
  type NavItem,
  type NavLink,
} from "@/lib/site-nav";

const ICONS: Record<NavIcon, LucideIcon> = {
  lineChart: LineChart,
  factory: Factory,
  boxes: Boxes,
  layers: Layers,
  hardHat: HardHat,
  package: Package,
  cog: Cog,
  wrench: Wrench,
  stethoscope: Stethoscope,
  zap: Zap,
  ship: Ship,
};

export type NavTone = "dark" | "light";

/** Grace period so the pointer can cross the gap between trigger and panel. */
const CLOSE_DELAY_MS = 160;

type Translate = (key: string) => string;

function linkLabel(t: Translate, link: NavLink): string {
  return link.labelKey ? t(link.labelKey) : link.label ?? "";
}

/** Hrefs that mark a top-level item as "current" for the active route. */
function activeHrefs(item: NavItem): string[] {
  return item.kind === "link" ? [item.href] : item.links.map((l) => l.href);
}

function isCurrent(pathname: string, hrefs: string[]): boolean {
  return hrefs.some((href) => {
    const p = navHrefPathname(href);
    if (p === "/") return pathname === "/";
    return pathname === p || pathname.startsWith(`${p}/`);
  });
}

function triggerClass(tone: NavTone, open: boolean, current: boolean, padding = "px-2 xl:px-3"): string {
  const base = `inline-flex items-center gap-1 whitespace-nowrap rounded-lg py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 ${padding}`;
  if (tone === "dark") {
    const state = open
      ? "bg-white/10 text-white"
      : current
        ? "bg-white/10 text-cyan-glow"
        : "text-white/75 hover:bg-white/5 hover:text-white";
    return `${base} focus-visible:ring-cyan-glow/60 ${state}`;
  }
  const state = open
    ? "bg-slate-100 text-ink"
    : current
      ? "bg-cyan-soft text-cyan"
      : "text-ink-muted hover:bg-slate-50 hover:text-ink";
  return `${base} focus-visible:ring-cyan/40 ${state}`;
}

const PANEL_SURFACE =
  "overflow-hidden rounded-2xl border border-slate-200/80 bg-white text-ink shadow-cardHover motion-safe:animate-[fade-up_0.22s_cubic-bezier(0.16,1,0.3,1)_both]";

/* ------------------------------------------------------------------ */
/* Panels                                                              */
/* ------------------------------------------------------------------ */

function ListPanel({ menu, t }: { menu: ListMenu; t: Translate }) {
  return (
    <ul className="w-64 py-2">
      {menu.links.map((link) => {
        const Icon = link.icon ? ICONS[link.icon] : null;
        return (
          <li key={link.href} className={link.startsGroup ? "mt-2 border-t border-slate-100 pt-2" : undefined}>
            <Link
              href={link.href}
              className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-ink-muted transition hover:bg-slate-50 hover:text-ink"
            >
              {Icon && <Icon className="h-4 w-4 text-cyan" aria-hidden />}
              {linkLabel(t, link)}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/* ------------------------------------------------------------------ */
/* Desktop menu                                                        */
/* ------------------------------------------------------------------ */

type MegaMenuProps = {
  tone: NavTone;
  items?: NavItem[];
  className?: string;
};

export default function MegaMenu({
  tone,
  items = SITE_NAV,
  className = "",
}: MegaMenuProps) {
  const t = useTranslations("megaMenu");
  const pathname = usePathname();
  const [openId, setOpenId] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const triggerRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const closeTimer = useRef<number | null>(null);
  // Set while we programmatically refocus a trigger after Escape, so the
  // trigger's onFocus doesn't immediately reopen the menu we just closed.
  const suppressFocusOpen = useRef(false);

  const cancelClose = useCallback(() => {
    if (closeTimer.current !== null) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  }, []);

  const scheduleClose = useCallback(() => {
    cancelClose();
    closeTimer.current = window.setTimeout(() => setOpenId(null), CLOSE_DELAY_MS);
  }, [cancelClose]);

  const openMenu = useCallback(
    (id: string) => {
      cancelClose();
      setOpenId(id);
    },
    [cancelClose],
  );

  useEffect(() => {
    setOpenId(null);
  }, [pathname]);

  useEffect(() => cancelClose, [cancelClose]);

  useEffect(() => {
    if (!openId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpenId(null);
      suppressFocusOpen.current = true;
      triggerRefs.current[openId]?.focus();
      suppressFocusOpen.current = false;
    };
    const onPointerDown = (e: PointerEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpenId(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [openId]);

  const onNavBlur = (e: React.FocusEvent) => {
    const next = e.relatedTarget as Node | null;
    if (next && navRef.current && !navRef.current.contains(next)) setOpenId(null);
  };

  return (
    <nav
      ref={navRef}
      aria-label={t("menuLabel")}
      className={`items-center gap-0.5 ${className}`}
      onBlur={onNavBlur}
    >
      {items.map((item) => {
        const current = isCurrent(pathname, activeHrefs(item));
        if (item.kind === "link") {
          return (
            <Link key={item.id} href={item.href} className={triggerClass(tone, false, current)}>
              {t(item.labelKey)}
            </Link>
          );
        }

        const open = openId === item.id;
        const panelId = `mega-menu-${item.id}`;
        const labelHref = item.href;
        const label = t(item.labelKey);
        const chevron = (
          <ChevronDown
            className={`h-3.5 w-3.5 opacity-70 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
            aria-hidden
          />
        );
        const toggleProps = {
          ref: (el: HTMLButtonElement | null) => {
            triggerRefs.current[item.id] = el;
          },
          type: "button" as const,
          "aria-expanded": open,
          "aria-haspopup": true,
          "aria-controls": panelId,
          onClick: () => (open ? setOpenId(null) : openMenu(item.id)),
          onFocus: () => {
            if (!suppressFocusOpen.current) openMenu(item.id);
          },
        };

        return (
          <div
            key={item.id}
            className="relative"
            onMouseEnter={() => openMenu(item.id)}
            onMouseLeave={scheduleClose}
          >
            {labelHref ? (
              <span className={triggerClass(tone, open, current, "p-0 gap-0")}>
                <Link
                  href={labelHref}
                  className="rounded-l-lg py-2 pl-2 pr-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset xl:pl-3"
                >
                  {label}
                </Link>
                <button
                  {...toggleProps}
                  aria-label={t("openSubmenu", { label })}
                  className="rounded-r-lg py-2 pl-0.5 pr-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset xl:pr-3"
                >
                  {chevron}
                </button>
              </span>
            ) : (
              <button {...toggleProps} className={triggerClass(tone, open, current)}>
                {label}
                {chevron}
              </button>
            )}

            {open && (
              <div
                id={panelId}
                className="absolute left-0 top-full z-50 pt-2"
                onMouseEnter={cancelClose}
                onMouseLeave={scheduleClose}
              >
                <div className={PANEL_SURFACE}>
                  <ListPanel menu={item} t={t} />
                </div>
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );
}

/* ------------------------------------------------------------------ */
/* Mobile: collapsible groups for the drawers                          */
/* ------------------------------------------------------------------ */

type MobileProps = {
  tone: NavTone;
  onNavigate?: () => void;
  items?: NavItem[];
};

export function MegaMenuMobile({ tone, onNavigate, items = SITE_NAV }: MobileProps) {
  const t = useTranslations("megaMenu");
  const pathname = usePathname();
  const [expanded, setExpanded] = useState<string | null>(null);

  const dark = tone === "dark";
  const rowClass = dark
    ? "text-white/85 hover:bg-white/5"
    : "text-ink hover:bg-slate-50";
  const currentClass = dark ? "text-cyan-glow" : "text-cyan";
  const subClass = dark ? "text-white/75 hover:bg-white/5 hover:text-white" : "text-ink-muted hover:bg-slate-50 hover:text-ink";
  const iconClass = dark ? "text-cyan-glow" : "text-cyan";

  return (
    <div className="flex flex-col gap-0.5">
      {items.map((item) => {
        const current = isCurrent(pathname, activeHrefs(item));
        if (item.kind === "link") {
          return (
            <Link
              key={item.id}
              href={item.href}
              onClick={onNavigate}
              className={`block rounded-lg px-3 py-2.5 text-sm font-medium ${current ? currentClass : rowClass}`}
            >
              {t(item.labelKey)}
            </Link>
          );
        }
        const open = expanded === item.id;
        const groupId = `mobile-nav-${item.id}`;
        return (
          <div key={item.id}>
            <button
              type="button"
              aria-expanded={open}
              aria-controls={groupId}
              onClick={() => setExpanded(open ? null : item.id)}
              className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium ${
                current ? currentClass : rowClass
              }`}
            >
              {t(item.labelKey)}
              <ChevronDown
                className={`h-4 w-4 opacity-70 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
                aria-hidden
              />
            </button>
            <div id={groupId} hidden={!open} className="pb-2 pl-3">
              {item.links.map((link) => {
                const Icon = link.icon ? ICONS[link.icon] : null;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={onNavigate}
                    className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm ${subClass} ${
                      link.startsGroup ? `mt-2 border-t pt-3 ${dark ? "border-white/10" : "border-slate-100"}` : ""
                    }`}
                  >
                    {Icon && <Icon className={`h-4 w-4 ${iconClass}`} aria-hidden />}
                    {linkLabel(t, link)}
                  </Link>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
