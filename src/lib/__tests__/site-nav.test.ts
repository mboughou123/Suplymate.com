import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import en from "../../../messages/en.json";
import { SITE_NAV, navHrefPathname, navItemLinks, supplierIndustryHref } from "@/lib/site-nav";
import { INDUSTRIES } from "@/data/industries";
import { logisticsDirectoryHref } from "@/data/logistics-providers";

function lookup(key: string): unknown {
  return key.split(".").reduce<unknown>((cur, part) => {
    if (cur && typeof cur === "object") return (cur as Record<string, unknown>)[part];
    return undefined;
  }, en.megaMenu);
}

/** Every i18n key referenced by the nav model, including panel-only copy. */
function collectKeys(): string[] {
  const keys: string[] = [];
  for (const item of SITE_NAV) {
    keys.push(item.labelKey);
    for (const link of navItemLinks(item)) {
      if (link.labelKey) keys.push(link.labelKey);
    }
  }
  return keys;
}

describe("site navigation model", () => {
  it("keeps only the essentials at the top level", () => {
    expect(SITE_NAV.map((i) => i.id)).toEqual(["suppliers-products", "mate", "network", "pricing", "contact"]);
  });

  it("still reaches the pages that left the menu from the footer", () => {
    const footer = readFileSync(resolve(process.cwd(), "src/components/Footer.tsx"), "utf8");
    for (const href of ["/about", "/blog", "/careers", "/contact", "/materials"]) {
      expect(footer).toContain(`href="${href}"`);
    }
  });

  it("resolves every i18n key in the megaMenu namespace", () => {
    for (const key of collectKeys()) {
      expect(typeof lookup(key), key).toBe("string");
    }
  });

  it("gives every link either a translated or a literal label", () => {
    for (const item of SITE_NAV) {
      for (const link of navItemLinks(item)) {
        expect(Boolean(link.labelKey || link.label), `${item.id} → ${link.href}`).toBe(true);
      }
    }
  });

  it("only links to existing locale-aware pages", () => {
    for (const item of SITE_NAV) {
      for (const link of navItemLinks(item)) {
        const pathname = navHrefPathname(link.href);
        const file = resolve(process.cwd(), "src/app/[locale]", pathname === "/" ? "page.tsx" : `${pathname.slice(1)}/page.tsx`);
        expect(existsSync(file), `${item.id} → ${link.href}`).toBe(true);
      }
    }
  });

  it("does not expose a cart anywhere in the navigation", () => {
    for (const item of SITE_NAV) {
      for (const link of navItemLinks(item)) {
        expect(link.href).not.toMatch(/cart/i);
      }
    }
  });

  it("groups suppliers, products, materials, industries and logistics in one section", () => {
    const suppliers = SITE_NAV.find((i) => i.id === "suppliers-products");
    expect(suppliers?.kind).toBe("list");
    if (suppliers?.kind !== "list") return;
    expect(suppliers.href).toBe("/suppliers");
    expect(suppliers.links.map((l) => l.href)).toEqual([
      "/suppliers",
      "/products",
      "/materials",
      ...INDUSTRIES.map((i) => supplierIndustryHref(i.id)),
      logisticsDirectoryHref(),
    ]);
    for (const link of suppliers.links) expect(link.icon, link.href).toBeTruthy();
  });
});
