import { describe, expect, it } from "vitest";
import { fitLogoName } from "@/lib/logo-tile";
import { getFallbackSupplierNames } from "@/lib/data-service";

describe("company name on the logo tile", () => {
  it("writes the whole name, dropping only taglines and over-long legal parts", () => {
    expect(fitLogoName("U.S. Pipe").text).toBe("U.S. Pipe");
    expect(fitLogoName("Dubai Cable Company (Private) Limited (Ducab)").text).toContain("Dubai Cable Company");
    expect(fitLogoName("VIRWADIA STEELS - SS Sheet, SS Pipe").text).toBe("VIRWADIA STEELS");
  });

  it("gives every supplier a readable size", () => {
    for (const name of getFallbackSupplierNames().values()) {
      const { text, size } = fitLogoName(name);
      expect(text.length).toBeGreaterThan(0);
      expect(size).toBeGreaterThanOrEqual(9);
      expect(size).toBeLessThanOrEqual(18);
    }
  });
});
