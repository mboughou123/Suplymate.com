"use client";

import { useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ChevronDown, Globe } from "lucide-react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { localeNames, menuLocales, type Locale } from "@/i18n/routing";

/** Switches the page you are on to another language, and remembers the choice. */
export default function LanguageMenu({ dark = false, className = "" }: { dark?: boolean; className?: string }) {
  const t = useTranslations("settings");
  const locale = useLocale() as Locale;
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();

  return (
    <div
      className={`relative inline-flex shrink-0 items-center rounded-xl transition focus-within:ring-2 focus-within:ring-cyan/40 ${
        dark ? "text-white/90 hover:bg-white/10" : "text-ink-muted hover:bg-slate-100 hover:text-ink"
      } ${pending ? "opacity-60" : ""} ${className}`}
    >
      <Globe className="pointer-events-none absolute start-2.5 h-4 w-4" aria-hidden />
      <select
        aria-label={t("language")}
        value={locale}
        disabled={pending}
        onChange={(e) => {
          const next = e.target.value as Locale;
          const { search, hash } = window.location;
          startTransition(() => router.replace(`${pathname}${search}${hash}`, { locale: next, scroll: false }));
        }}
        // Icon only on small laptops, where longer languages would push the header off screen.
        className="w-full cursor-pointer appearance-none rounded-xl bg-transparent py-2 pe-7 ps-8 text-sm font-medium lg:max-xl:w-14 lg:max-xl:pe-0 lg:max-xl:text-transparent focus:outline-none"
      >
        {menuLocales(locale).map((l) => (
          <option key={l} value={l} lang={l} className="bg-white text-ink">
            {localeNames[l]}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute end-2 h-3.5 w-3.5" aria-hidden />
    </div>
  );
}
