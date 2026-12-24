import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { STATIC_PATHS } from "@/app/sitemap";
import { BLOG_POSTS } from "@/data/blog";
import { products, type Product } from "@/data/products";
import { parseInlineLinks } from "@/lib/inline-links";
import { SUPPLIER_NOT_CONFIRMED, getProductDetail } from "@/lib/product-detail";

const APP = path.resolve(__dirname, "../../app/[locale]");
const pageFile = (route: string) => path.join(APP, route, "page.tsx");

describe("canonical tags", () => {
  it("the layout sets none, because every page would inherit it", () => {
    expect(readFileSync(path.join(APP, "layout.tsx"), "utf8")).not.toMatch(/alternates|canonical/);
  });

  // Login and signup are client pages with nothing to rank.
  const routes = STATIC_PATHS.filter((p) => p !== "/login" && p !== "/signup");
  it.each(routes)("%s names itself as the main version", (route) => {
    const source = readFileSync(pageFile(route), "utf8");
    expect(source).toContain(
      route ? `buildPageAlternates(locale as Locale, "${route}")` : "buildPageAlternates(locale as Locale)",
    );
  });
});

describe("article links", () => {
  it("parses site links and leaves everything else as text", () => {
    expect(parseInlineLinks("See [prices](/materials) now")).toEqual([
      { text: "See " },
      { text: "prices", href: "/materials" },
      { text: " now" },
    ]);
    expect(parseInlineLinks("[x](https://a.example) [y](//b.example)")).toHaveLength(1);
  });

  const links = BLOG_POSTS.flatMap((post) =>
    [
      ...post.sections.flatMap((s) => [...s.paragraphs, ...(s.bullets ?? [])]).flatMap(parseInlineLinks).map((p) => p.href),
      post.cta?.href,
    ]
      .filter((href): href is string => Boolean(href))
      .map((href) => [post.slug, href] as const),
  );
  it.each(links)("%s → %s exists", (slug, href) => {
    const route = href.split(/[?#]/)[0];
    expect(route).not.toBe(`/blog/${slug}`);
    const article = route.match(/^\/blog\/(.+)$/)?.[1];
    if (article) expect(BLOG_POSTS.some((p) => p.slug === article)).toBe(true);
    else expect(existsSync(pageFile(route))).toBe(true);
  });

  it("leaves no unparsed link markup in an article", () => {
    for (const post of BLOG_POSTS)
      for (const text of post.sections.flatMap((s) => [...s.paragraphs, ...(s.bullets ?? [])]))
        for (const part of parseInlineLinks(text)) expect(part.text).not.toMatch(/\]\(/);
  });
});

describe("product supplier", () => {
  const base: Product = { ...products[0], supplierId: undefined, supplierName: undefined };

  it("is not confirmed when the record names none", () => {
    const { supplier } = getProductDetail(base);
    expect(supplier).toMatchObject({ name: SUPPLIER_NOT_CONFIRMED, known: false, href: "", verified: false });
  });

  it("uses the recorded name, never another company", () => {
    const { supplier } = getProductDetail({
      ...base,
      supplierId: "rockwellautomation-com",
      supplierName: "Rockwellautomation",
    });
    expect(supplier.name).toBe("Rockwell Automation");
    expect(supplier.known).toBe(true);
  });
});
