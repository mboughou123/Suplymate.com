/**
 * Site-wide navigation shared by the dark `Navbar` and the homepage
 * `HomeTopNav`. Deliberately a short, flat list: everything else (pricing,
 * materials, network, careers…) is reachable from the footer.
 */
export type NavItem = {
  href: string;
  /** i18n key inside the `navigation` namespace. */
  labelKey: string;
};

/** Top-level navigation, in display order. */
export const SITE_NAV: NavItem[] = [
  { href: "/suppliers", labelKey: "suppliers" },
  { href: "/products", labelKey: "products" },
  { href: "/ai-assistant", labelKey: "mateAi" },
  { href: "/blog", labelKey: "blog" },
  { href: "/about", labelKey: "aboutUs" },
  { href: "/contact", labelKey: "contact" },
];

/** Whether `href` is the current route or a parent of it. */
export function isCurrentNavHref(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}
