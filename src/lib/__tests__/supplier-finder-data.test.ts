import { describe, expect, it } from "vitest";
import type { Supplier } from "@/data/suppliers";
import { buildFinderData, finderCerts, FREE_EXAMPLE_ID } from "@/lib/supplier-finder-data";

const make = (over: Partial<Supplier>): Supplier =>
  ({
    id: "acme-steel-in", name: "Acme Steel", industry: "Steel", category: "Steel & Metals", location: "Pune, India",
    products: ["Coil"], moq: "1 t", reliabilityScore: 0, logoUrl: "/images/a.png", imageUrl: "/images/b.jpg", website: "https://acme.example",
    phone: "+91 98735 92580", email: "sales@acme.example", certificationsDetailed: [{ name: "ISO 9001" }], ...over,
  }) as unknown as Supplier;

describe("homepage supplier finder", () => {
  it("publishes contact details for the free example only", () => {
    const free = make({ id: FREE_EXAMPLE_ID, name: "Neway Valve" });
    const [category] = buildFinderData([make({}), free]);
    expect(category.suppliers.filter((s) => s.contact).map((s) => s.id)).toEqual([FREE_EXAMPLE_ID]);
  });

  it("never puts other contact values in the page data", () => {
    const json = JSON.stringify(buildFinderData([make({})]));
    expect(json).toContain("Acme Steel");
    expect(json).not.toMatch(/98735|acme\.example/);
  });

  it("shows what a supplier makes and a clean location", () => {
    const featuredProducts = [{ id: "p", name: "Line Pipe (API 5L)" }];
    const [category] = buildFinderData([make({ location: "AE, United Arab Emirates", featuredProducts } as Partial<Supplier>)]);
    expect(category.suppliers[0]).toMatchObject({ location: "United Arab Emirates", products: ["Line Pipe", "Coil"] });
  });

  it("skips records whose id belongs to another company, but still counts them", () => {
    const [category] = buildFinderData([make({}), make({ id: "tegh-cables-mumbai", name: "Polycab" })]);
    expect(category.count).toBe(2);
    expect(category.suppliers.map((s) => s.name)).toEqual(["Acme Steel"]);
  });

  it("drops certificates that are only claimed and removes duplicates", () => {
    const certificationsDetailed = [{ name: "ISO 9001" }, { name: "ISO 9001 " }, { name: "IS 694 (claimed)" }];
    expect(finderCerts(make({ certificationsDetailed } as Partial<Supplier>))).toEqual([{ name: "ISO 9001" }]);
  });
});
