import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import en from "../../../messages/en.json";
import { SITE_NAV, isCurrentNavHref } from "@/lib/site-nav";

describe("site navigation", () => {
  it("stays short, in the expected order", () => {
    expect(SITE_NAV.map((i) => i.href)).toEqual([
      "/suppliers",
      "/products",
      "/ai-assistant",
      "/blog",
      "/about",
      "/contact",
    ]);
  });

  it("has an English label for every item", () => {
    const labels = en.navigation as Record<string, string>;
    for (const item of SITE_NAV) expect(labels[item.labelKey], item.labelKey).toBeTruthy();
  });

  it("only links to existing pages", () => {
    for (const { href } of SITE_NAV) {
      expect(existsSync(resolve(process.cwd(), "src/app/[locale]", href.slice(1), "page.tsx")), href).toBe(true);
    }
  });

  it("keeps pages dropped from the header reachable from the footer", () => {
    const footer = readFileSync(resolve(process.cwd(), "src/components/Footer.tsx"), "utf8");
    for (const href of ["/pricing", "/materials", "/network", "/careers"]) {
      expect(footer, href).toContain(`href="${href}"`);
    }
  });

  it("marks nested routes as current without matching lookalikes", () => {
    expect(isCurrentNavHref("/blog/some-post", "/blog")).toBe(true);
    expect(isCurrentNavHref("/products", "/products")).toBe(true);
    expect(isCurrentNavHref("/blogging", "/blog")).toBe(false);
    expect(isCurrentNavHref("/", "/suppliers")).toBe(false);
  });
});
