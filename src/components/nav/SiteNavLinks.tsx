"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { SITE_NAV, isCurrentNavHref } from "@/lib/site-nav";

type NavTone = "dark" | "light";

const TONE: Record<NavTone, { idle: string; current: string }> = {
  dark: {
    idle: "text-white/75 hover:bg-white/5 hover:text-white focus-visible:ring-cyan-glow/60",
    current: "bg-white/10 text-cyan-glow focus-visible:ring-cyan-glow/60",
  },
  light: {
    idle: "text-ink-muted hover:bg-slate-50 hover:text-ink focus-visible:ring-cyan/40",
    current: "bg-cyan-soft text-cyan focus-visible:ring-cyan/40",
  },
};

type Props = {
  tone: NavTone;
  /** `row` for the desktop header, `stack` for the mobile drawer. */
  layout?: "row" | "stack";
  onNavigate?: () => void;
};

/** The site's main links. Render inside a `<nav>`. */
export default function SiteNavLinks({ tone, layout = "row", onNavigate }: Props) {
  const t = useTranslations("navigation");
  const pathname = usePathname();
  const stack = layout === "stack";

  return (
    <ul className={stack ? "flex flex-col gap-0.5" : "flex items-center gap-1"}>
      {SITE_NAV.map(({ href, labelKey }) => {
        const current = isCurrentNavHref(pathname, href);
        return (
          <li key={href}>
            <Link
              href={href}
              onClick={onNavigate}
              aria-current={current ? "page" : undefined}
              className={`block whitespace-nowrap rounded-lg px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 ${
                stack ? "py-2.5" : "py-2"
              } ${current ? TONE[tone].current : TONE[tone].idle}`}
            >
              {t(labelKey)}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
