/**
 * Site-wide navigation model shared by the dark `Navbar` and the homepage
 * `HomeTopNav`, so both render the same top-level items and mega-menus.
 *
 * Framework-free on purpose: labels are i18n keys inside the `megaMenu`
 * namespace (or literal `label`s for data-driven entries such as industries) and icons are string ids resolved by the MegaMenu component.
 */
import { INDUSTRIES, type IndustryId } from "@/data/industries";
import { logisticsDirectoryHref } from "@/data/logistics-providers";

export type NavIcon =
  | "factory"
  | "boxes"
  | "lineChart"
  | "layers"
  | "hardHat"
  | "package"
  | "cog"
  | "wrench"
  | "stethoscope"
  | "zap"
  | "ship";

export type NavLink = {
  href: string;
  /** i18n key inside `megaMenu` — use instead of `label` for translated copy. */
  labelKey?: string;
  /** Literal label for data-driven entries (industry names). */
  label?: string;
  icon?: NavIcon;
  /** Draws a rule above this entry to start a new group. */
  startsGroup?: boolean;
};

export type ListMenu = {
  kind: "list";
  id: string;
  labelKey: string;
  /** When set, the top-level label is itself a link and a separate chevron opens the list. */
  href?: string;
  links: NavLink[];
};

export type PlainLink = {
  kind: "link";
  id: string;
  labelKey: string;
  href: string;
};

export type NavItem = ListMenu | PlainLink;

/** Deep link into the supplier directory pre-filtered to an industry. */
export function supplierIndustryHref(industryId: string): string {
  return `/suppliers?industry=${encodeURIComponent(industryId)}`;
}

const INDUSTRY_NAV: Record<IndustryId, { labelKey: string; icon: NavIcon }> = {
  metals: { labelKey: "suppliers.industries.metals", icon: "layers" },
  construction: { labelKey: "suppliers.industries.construction", icon: "hardHat" },
  packaging: { labelKey: "suppliers.industries.packaging", icon: "package" },
  machinery: { labelKey: "suppliers.industries.machinery", icon: "cog" },
  "hardware-components": { labelKey: "suppliers.industries.hardwareComponents", icon: "wrench" },
  biomedical: { labelKey: "suppliers.industries.biomedical", icon: "stethoscope" },
  "electrical-industrial": { labelKey: "suppliers.industries.electricalIndustrial", icon: "zap" },
};

/** Suppliers and products share one section: the main pages first, then industries. */
export const SUPPLIERS_PRODUCTS_MENU: ListMenu = {
  kind: "list",
  id: "suppliers-products",
  labelKey: "top.suppliersProducts",
  href: "/suppliers",
  links: [
    { href: "/suppliers", labelKey: "suppliers.all", icon: "factory" },
    { href: "/products", labelKey: "products.catalogue", icon: "boxes" },
    { href: "/materials", labelKey: "top.materials", icon: "lineChart" },
    ...INDUSTRIES.map((industry, i) => ({
      href: supplierIndustryHref(industry.id),
      ...INDUSTRY_NAV[industry.id],
      startsGroup: i === 0,
    })),
    { href: logisticsDirectoryHref(), labelKey: "suppliers.logistics", icon: "ship" },
  ],
};

/**
 * Top-level navigation, in display order. Essentials only: About, Blog and
 * Careers live in the footer, and industries sit under Suppliers & Products.
 */
export const SITE_NAV: NavItem[] = [
  SUPPLIERS_PRODUCTS_MENU,
  { kind: "link", id: "mate", labelKey: "solutions.goals.askMate", href: "/ai-assistant" },
  { kind: "link", id: "network", labelKey: "top.network", href: "/network" },
  { kind: "link", id: "pricing", labelKey: "top.pricing", href: "/pricing" },
  { kind: "link", id: "contact", labelKey: "top.contact", href: "/contact" },
];

/** Every link inside a nav item (used for active-state detection and tests). */
export function navItemLinks(item: NavItem): NavLink[] {
  return item.kind === "link" ? [{ href: item.href, labelKey: item.labelKey }] : item.links;
}

/** Pathname (no query/hash) of a nav href, for matching against the current route. */
export function navHrefPathname(href: string): string {
  return href.split(/[?#]/)[0] || "/";
}
