import { describe, expect, it } from "vitest";
import { CATEGORY_FILTERS, type FilterNode } from "@/data/category-filters";
import { supplierCategories, type Supplier } from "@/data/suppliers";
import { categoryOptions, directoryFilters, productTags, supplierTags } from "@/lib/category-filters";
import { isOnPath } from "@/lib/filter-choice";

const LOCALES = ["en", "fr", "ar", "zh"];

describe("category filter lists", () => {
  it("cover every supplier category", () => {
    expect(CATEGORY_FILTERS.map((tree) => tree.category).sort()).toEqual([...supplierCategories].sort());
  });

  it.each(CATEGORY_FILTERS.map((tree) => [tree.category, tree] as const))("are sound for %s", (category, tree) => {
    const paths: string[] = [];
    const walk = (nodes: FilterNode[], path: string) => {
      for (const node of nodes) {
        paths.push(path + node.id);
        walk(node.children, `${path}${node.id}/`);
      }
    };
    walk(tree.types, "");
    for (const { id, under = [] } of tree.attributes) {
      expect(under.filter((path) => !paths.includes(path)), id).toEqual([]);
    }

    for (const locale of LOCALES) {
      const { types, attributes } = categoryOptions(category, locale)!;
      const all = [...types, ...attributes];
      expect(new Set(all.map((o) => o.id)).size).toBe(all.length);
      expect(all.filter((o) => !o.name.trim())).toEqual([]);

      // Two chips with one wording must never stand in the same row.
      const everywhere = [tree.id];
      const meet = (a = everywhere, b = everywhere) => a.some((x) => b.some((y) => isOnPath(x, y) || isOnPath(y, x)));
      const doubles = attributes.flatMap((a, i) =>
        attributes.slice(i + 1).flatMap((b) => (a.name === b.name && meet(a.under, b.under) ? [`${a.name}: ${a.id}, ${b.id}`] : [])),
      );
      expect(doubles, locale).toEqual([]);
    }
  });

  it("name the choices in the visitor's language, or in English", () => {
    const steel = (locale?: string) => categoryOptions("Steel & Metals", locale)!.types[0]!.name;
    expect([steel(), steel("fr"), steel("de")]).toEqual(["Steel", "Acier", "Steel"]);
    expect(categoryOptions("Machinery")).toBeNull();
    expect(categoryOptions(undefined)).toBeNull();
  });
});

describe("productTags", () => {
  it("has every chip of Alibaba's metal work row", () => {
    const name =
      "Custom Industrial Parts, Laser Cutting Service, Brass, Round, Waterproof, Anodized or Powder Coated, ±0.05mm, STEP Drawing";
    expect(productTags("Steel & Metals", name)).toEqual(
      expect.arrayContaining([
        "metals/fabrication/laser-cutting",
        "use:industrial",
        "shape:round",
        "finish:anodized",
        "finish:powder-coated",
        "feature:waterproof",
        "material:brass",
        "drawing:step",
        "tolerance:0.05",
      ]),
    );
  });

  it("knows nothing about a category without a list", () => {
    expect(productTags("Machinery", "Steel plate")).toEqual([]);
  });

  it.each([
    ["Molybdenum/Rhenium Alloy Foil", "refractory/molybdenum-rhenium"],
    ["Zinc-Magnesium Strip", "steel/flat/coated/zam"],
    ["Pickled Strip", "steel/flat/pickled-oiled"],
    ["Weathering-resistant steels", "steel/plate/weathering"],
    ["Manganese alloys", "raw/ferroalloys"],
    ["Iron and iron alloyed powders", "raw/iron-powder"],
    ["EDM Wire Erosion", "fabrication/machining/edm"],
    ["Electropolishing", "fabrication/finishing"],
    ["Concentric reducers", "fittings/elbows"],
    ["Ferrous metal scrap", "scrap/steel"],
    ["Lead battery recycling", "scrap/lead"],
    ["Stainless Steel Tool Wrap", "stainless/foil"],
    ["Mould bases", "fabrication/molds"],
    ["Stainless steel butt weld elbows", "fittings/elbows"],
    ["Butt-weld pipe tees", "fittings/elbows"],
    ["Zinc diecasting alloys", "other/zinc"],
    ["Ferroniobium", "raw/ferroalloys"],
    ["Stamped and bent parts", "fabrication/stamping"],
  ])("reads the makers' own words: %s", (name, type) => {
    expect(productTags("Steel & Metals", name)).toContain(`metals/${type}`);
  });

  it.each([
    ["Zinc-Magnesium Strip", "other/magnesium"],
    ["Pickled steel tubes", "steel/flat"],
    ["Non-ferrous metal scrap", "scrap/steel"],
    ["Spark erosion machine", "fabrication"],
    ["Aluminium sheet ingots", "aluminum/sheet"],
    ["Copper cable recycling machine", "scrap"],
  ])("does not take a word for another product: %s", (name, type) => {
    expect(productTags("Steel & Metals", name)).not.toContain(`metals/${type}`);
  });

  it.each([
    ["Service Drop Duplex", "cables/overhead/service-drop"],
    ["Position switches", "switches/limit"],
    ["Plywood Reels", "accessories/drums"],
    ["Gas Engines", "power-supply/gas"],
    ["Braided Quartz Sleeves", "accessories/sleeves/braided"],
    ["Wire Twisters", "machinery/making"],
    ["Wire drawing lines", "machinery/making"],
    ["Mica cable tapes", "materials/tapes"],
  ])("reads the cable makers' own words: %s", (name, type) => {
    expect(productTags("Cables & Electrical", name)).toContain(`cables-electrical/${type}`);
  });

  it.each([
    ["Blast Hose", "hoses/rubber/sandblast"],
    ["Hoses for sand blasting", "hoses/rubber/sandblast"],
    ["Twin Wall Boom Pipe", "steel/concrete-pump"],
    ["Dripline", "plastic/pe/irrigation"],
    ["YOYO extendable hose", "hoses/garden/expandable"],
    ["PP compression fittings", "fittings/hdpe/compression"],
    ["Spigot fittings", "fittings/hdpe/butt-fusion"],
    ["Corrugators", "machinery/extrusion"],
    ["Lasertube", "machinery/cutting"],
    ["Hydraulic Crimpers", "machinery/crimping"],
    ["BlazeMaster CPVC Pipe", "plastic/cpvc/sprinkler"],
  ])("reads the pipe makers' own words: %s", (name, type) => {
    expect(productTags("Tubes & Pipes", name)).toContain(`pipes/${type}`);
  });

  it.each([
    ["Drip irrigation valves", "plastic/pe/irrigation"],
    ["Concrete pipeline", "steel/concrete-pump"],
    ["Socket and spigot fittings", "fittings/hdpe/butt-fusion"],
  ])("does not take a pipe word for another product: %s", (name, type) => {
    expect(productTags("Tubes & Pipes", name)).not.toContain(`pipes/${type}`);
  });

  it.each([
    ["Construction", "Plancher poutrelle hourdis", "construction/concrete/precast", "construction/structural-steel/sections"],
    ["Construction", "Poutrelles précontraintes", "construction/concrete/precast", "construction/structural-steel/sections"],
    ["Construction", "Beam & block floors", "construction/concrete/precast", "construction/flooring"],
    ["Construction", "Aggregate Blocks", "construction/masonry/blocks", "construction/aggregates"],
    ["Construction", "Thermalite Aircrete Blocks", "construction/masonry/aac", "construction/concrete"],
    ["Packaging", "Woven Polypropylene Bags", "packaging/flexible/woven-sacks", "packaging/textile/nonwoven"],
    ["Packaging", "Non woven polypropylene bag", "packaging/textile/nonwoven", "packaging/flexible/woven-sacks"],
    ["Packaging", "PET Plastic Kegs", "packaging/plastic", "packaging/metal/kegs"],
    ["Industrial Parts", "CNC Servo Turret Punch Press", "parts/machine-tools/presses", "parts/motors-drives"],
    ["Industrial Parts", "Timing belt conveyors", "parts/conveyors/belt", "parts/power-transmission/belts"],
  ])("files %s: %s where it belongs", (category, name, type, other) => {
    const tags = productTags(category, name);
    expect(tags).toContain(type);
    expect(tags).not.toContain(other);
  });
});

describe("directoryFilters", () => {
  const supplier = (id: string, name: string, products: string[], category = "Steel & Metals") =>
    ({ id, name, category, products }) as Supplier;
  const plates = supplier("a", "Acme Trading", ["Hardox 500", "Round bar S355"]);
  const pipes = supplier("b", "Acme Pipes", ["PVC pipe Ø110 mm"], "Tubes & Pipes");
  const unknown = supplier("c", "Acme Holding", ["Various goods"]);

  it("keeps the chips of each product together", () => {
    const tags = supplierTags(plates);
    expect(tags).toHaveLength(2);
    expect(tags[0]).toContain("hardness:500");
    expect(tags[1]).toContain("shape:round");
    expect(tags[1]).not.toContain("hardness:500");
  });

  it("sends the page only the choices a supplier offers", () => {
    const { options, tags } = directoryFilters([plates, pipes, unknown], "fr");
    expect(Object.keys(tags)).toEqual(["a", "b"]);
    const sent = options.flatMap((o) => [...o.types, ...o.attributes]).map((o) => o.id);
    expect(new Set(sent)).toEqual(new Set([...tags.a!, ...tags.b!].flat()));
    expect(options.find((o) => o.id === "metals")!.types.map((o) => o.name)).toContain("Tôles fortes");
  });
});
