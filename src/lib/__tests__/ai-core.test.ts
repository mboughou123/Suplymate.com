import { describe, expect, it } from "vitest";
import { parseRequirement } from "@/lib/ai/requirement-parser";
import { composeDemoReply } from "@/lib/ai/aiService";
import { matchSuppliers } from "@/lib/ai/supplier-matching";
import { loadMateCopy } from "@/lib/ai/mate-copy";
import { buildSourcingPlan, stageForIntent } from "@/lib/ai/sourcing-plan";
import { detectMaterials, MATERIAL_CATALOG } from "@/data/material-catalog";
import { materials } from "@/data/materials";
import type { Supplier } from "@/data/suppliers";

describe("requirement parser", () => {
  it("extracts material, quantity and destination", () => {
    const r = parseRequirement("I need 10 tons of steel delivered to San Diego.");
    expect(r.materials.map((m) => m.id)).toContain("steel");
    expect(r.quantity).toMatchObject({ value: 10, unit: "tons" });
    expect(r.location).toBe("San Diego");
    expect(r.intent).toBe("find_suppliers");
  });

  it("detects supplier discovery with a place", () => {
    const r = parseRequirement("Find aluminum suppliers in California.");
    expect(r.intent).toBe("find_suppliers");
    expect(r.materials[0]?.id).toBe("aluminum");
    expect(r.location).toBe("California");
  });

  it("routes beginners to a sourcing plan", () => {
    const r = parseRequirement("I want to build a house. What materials do I need?");
    expect(r.beginner).toBe(true);
    expect(r.intent).toBe("sourcing_plan");
  });

  it("treats material price comparisons as price questions", () => {
    expect(parseRequirement("Compare steel, aluminum and stainless prices.").intent).toBe("price");
    expect(parseRequirement("Compare these three suppliers.").intent).toBe("compare_suppliers");
    expect(parseRequirement("Which supplier has the best delivery time?").intent).toBe("compare_suppliers");
  });

  it("recognises material comparisons and substitutions", () => {
    expect(parseRequirement("What's the difference between 6061 and 7075 aluminum?").intent).toBe("material_info");
    expect(parseRequirement("Can I replace this material with something cheaper?").intent).toBe("material_substitute");
  });
});

describe("material catalog", () => {
  it("only charts catalog materials", () => {
    const ids = new Set(MATERIAL_CATALOG.map((m) => m.id));
    for (const m of materials) expect(ids.has(m.id)).toBe(true);
    expect(materials.find((m) => m.id === "crude-oil")).toBeUndefined();
  });

  it("detects aliases", () => {
    expect(detectMaterials("304 stainless tanks").map((m) => m.id)).toContain("stainless-steel");
    expect(detectMaterials("HDPE bottles").map((m) => m.id)).toContain("plastics-index");
  });

  it("labels every seed price as seed", () => {
    for (const m of materials) expect(m.source).toBe("seed");
  });
});

const supplier = (over: Partial<Supplier>): Supplier => ({
  id: "x",
  name: "X",
  industry: "Metal",
  location: "Somewhere",
  products: [],
  deliveryRegions: [],
  moq: "Contact supplier",
  reliabilityScore: 50,
  ...over,
});

describe("supplier matching", () => {
  const req = parseRequirement("Find aluminum suppliers in California with ISO certification");
  const pool: Supplier[] = [
    supplier({
      id: "cal-alu",
      name: "California Aluminum Works",
      category: "Steel & Metals",
      country: "United States",
      city: "Los Angeles",
      location: "Los Angeles, California",
      products: ["Aluminum extrusions", "6061 plate"],
      deliveryRegions: ["North America"],
      verified: true,
      googleRating: 4.6,
      googleReviews: 120,
      trustScore: 82,
      moq: "500 kg",
    }),
    supplier({
      id: "eu-steel",
      name: "Ruhr Steel GmbH",
      category: "Steel & Metals",
      country: "Germany",
      products: ["Hot rolled coil"],
      googleRating: 4.2,
    }),
    supplier({
      id: "boxes",
      name: "Box Co",
      industry: "Plastics & Packaging",
      category: "Packaging",
      country: "Poland",
      products: ["Corrugated boxes"],
    }),
  ];

  it("ranks the relevant, local, verified supplier first and explains why", () => {
    const matches = matchSuppliers(pool, req);
    expect(matches[0].supplier.id).toBe("cal-alu");
    expect(matches[0].overall).toBeGreaterThan(70);
    expect(matches[0].breakdown.location).toBe(98);
    expect(matches[0].reasons.join(" ")).toMatch(/Aluminum/);
  });

  it("never invents scores for missing data", () => {
    const matches = matchSuppliers(pool, parseRequirement("Find steel suppliers"));
    const steel = matches.find((m) => m.supplier.id === "eu-steel");
    // Makes the material but no delivery data -> delivery is null, not a number.
    expect(steel?.breakdown.delivery).toBeNull();
    expect(steel?.breakdown.price).toBeNull();
  });

  it("keeps a supplier's own MOQ and drops a category default", () => {
    const req = parseRequirement("hot rolled steel coil suppliers");
    const matches = matchSuppliers(
      [
        supplier({
          id: "template-moq",
          name: "Sarfraz Steel India",
          category: "Steel & Metals",
          country: "India",
          products: ["Hot rolled steel coil"],
          moq: "5 tons",
          googleRating: 5,
          googleReviews: 220,
        }),
        supplier({
          id: "own-moq",
          name: "Custom Coil Mill",
          category: "Steel & Metals",
          country: "India",
          products: ["Hot rolled steel coil"],
          moq: "12 tons",
          googleRating: 4.2,
          googleReviews: 30,
        }),
      ],
      req,
    );
    expect(matches.find((m) => m.supplier.id === "template-moq")?.supplier.moq).toBeNull();
    expect(matches.find((m) => m.supplier.id === "own-moq")?.supplier.moq).toBe("12 tons");

    const reply = composeDemoReply(req, [
      { type: "supplier_matches", requirement: req.text, totalConsidered: 719, matches },
    ]);
    expect(reply).toMatch(/ranks first because/);
    expect(reply).not.toMatch(/ranks first at/);
    expect(reply).not.toMatch(/%/);
  });

  it("drops suppliers with zero relevance to a specific request", () => {
    const matches = matchSuppliers(pool, req);
    expect(matches.find((m) => m.supplier.id === "boxes")).toBeUndefined();
  });

  it("treats a sector-only message as a sourcing request", () => {
    expect(parseRequirement("give hardware component").intent).toBe("find_suppliers");
    expect(parseRequirement("biomedical equipment").intent).toBe("find_suppliers");
  });

  it("ranks real hardware makers above cable mills for hardware requests", () => {
    const hw = parseRequirement("give hardware component");
    const matches = matchSuppliers(
      [
        supplier({
          id: "cables",
          name: "Cables House",
          category: "Cables & Electrical",
          products: ["10GXE02 copper cable", "Armoured power cable"],
        }),
        supplier({
          id: "bearings",
          name: "NTN Bearing",
          category: "Industrial Parts",
          products: ["Ball bearings", "Hex bolts and fasteners"],
        }),
      ],
      hw,
    );
    expect(matches[0].supplier.id).toBe("bearings");
  });
});

describe("sourcing plan", () => {
  it("produces the 8-step workflow with actions", async () => {
    const req = parseRequirement("I'm starting a manufacturing company. What suppliers should I look for?");
    const steps = buildSourcingPlan(req, 0, await loadMateCopy("en"));
    expect(steps).toHaveLength(8);
    expect(steps[0].title).toBe("Define requirements");
    expect(steps.some((s) => s.action?.href === "/suppliers")).toBe(true);
    expect(stageForIntent(req, false)).toBe("requirement");
  });
});

describe("matching against the real catalogue", () => {
  const top = async (q: string, n = 5) => {
    const { getSuppliersFromDb } = await import("@/lib/data-service");
    return matchSuppliers(await getSuppliersFromDb(), parseRequirement(q), n).map((m) => m.supplier);
  };

  it("finds the makers of a named material, not unrelated companies", async () => {
    expect((await top("Find titanium suppliers")).map((s) => s.id)).toEqual(["ati"]);
    for (const q of ["Find abrasion-resistant wear plate suppliers", "anti-abrasion steel", "Hardox 450 plate", "tôle anti-abrasion"]) {
      expect((await top(q))[0]?.id).toBe("ssab");
    }
  });

  it("covers every material in a multi-line request", async () => {
    const ids = (await top("We need titanium plate, abrasion-resistant steel plate and stainless steel plate.")).map((s) => s.id);
    expect(ids).toEqual(expect.arrayContaining(["ati", "ssab", "outokumpu"]));
  });

  it("puts suppliers in the requested country first, however it is typed", async () => {
    for (const q of ["I need steel in india", "steel from Indian suppliers", "acier inoxydable en Inde", "STAINLESS PIPE INDIA", "I need a material in india"]) {
      const found = await top(q);
      expect(found.length, q).toBeGreaterThan(0);
      expect(found.every((s) => s.country === "India"), q).toBe(true);
    }
  });
});

describe("places and materials in a request", () => {
  it("reads the country in any case, language or as a city or state", () => {
    expect(parseRequirement("copper cable in morocco").country).toBe("Morocco");
    expect(parseRequirement("câbles en cuivre au Maroc").country).toBe("Morocco");
    expect(parseRequirement("packaging suppliers in dubai").country).toBe("United Arab Emirates");
    expect(parseRequirement("aluminum suppliers in California").country).toBe("United States");
    expect(parseRequirement("please send us a quote for steel").country).toBeNull();
  });

  it("separates where to buy from where to deliver", () => {
    expect(parseRequirement("steel from germany delivered to Mexico")).toMatchObject({ country: "Germany", isDestination: false });
    expect(parseRequirement("10 tons of steel delivered to San Diego").isDestination).toBe(true);
  });

  it("does not read one material as two", () => {
    const ids = (q: string) => parseRequirement(q).materials.map((m) => m.id);
    expect(ids("stainless steel plate")).toEqual(["stainless-steel"]);
    expect(ids("glass wool insulation")).toEqual(["insulation"]);
    expect(ids("steel and stainless steel")).toEqual(["steel", "stainless-steel"]);
  });
});
