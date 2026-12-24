import { describe, expect, it } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";

describe("crawler files", () => {
  it("robots points at the root sitemap and hides account areas only", () => {
    const r = robots();
    expect(r.sitemap).toMatch(/^https?:\/\/[^/]+\/sitemap\.xml$/);
    const rules = Array.isArray(r.rules) ? r.rules[0] : r.rules;
    expect(rules.disallow).toContain("/*/dashboard$");
    // `/supplier/...` profiles must stay crawlable.
    expect(rules.disallow).not.toContain("/*/supplier/");
  });

  it("sitemap lists locale-prefixed pages without duplicates", () => {
    const urls = sitemap().map((e) => e.url);
    expect(urls.some((u) => u.endsWith("/en/suppliers"))).toBe(true);
    expect(new Set(urls).size).toBe(urls.length);
  });
});
