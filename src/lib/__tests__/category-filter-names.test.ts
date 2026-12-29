import { describe, expect, it } from "vitest";
import { productTags } from "@/lib/category-filters";

/** A product name, the deepest types it lands in, the chips it must get, and what it must not get. */
type Case = [name: string, types: string, chips?: string, not?: string];

const CASES: Record<string, Case[]> = {
  "Steel & Metals": [
    ["Tôle anti-abrasion 500 HB", "steel/plate/wear-resistant", "hardness:500"],
    ["Hardox 500", "steel/plate/wear-resistant", "hardness:500"],
    ["NM500 wear resistant steel plates", "steel/plate/wear-resistant", "hardness:500"],
    ["AR500 plate", "steel/plate/wear-resistant", "hardness:500"],
    ["Stainless steel plate 316L", "stainless/plate", "stainless-series:300 stainless-grade:316l", "stainless-grade:316"],
    ["304 grade steel sheet", "steel/flat", "flat-form:sheet", "stainless-grade:304"],
    ["Mild steel angles", "steel/sections/angles"],
    ["Cold rolled steel sheet DC01", "steel/flat/cold-rolled", "sheet-grade:dc01"],
    ["Grain oriented silicon steel coil", "steel/flat/electrical", "grain:oriented", "grain:non-oriented"],
    ["Non grain oriented electrical steel M400-50A", "steel/flat/electrical", "grain:non-oriented", "grain:oriented"],
    ["Aluminum plate 5083", "aluminum/plate", "aluminum-series:5000 aluminum-grade:5083"],
    ["Aluminum sheet 5754", "aluminum/sheet", "aluminum-grade:5754"],
    ["Tôle aluminium 5086", "aluminum/sheet", "aluminum-grade:5086"],
    ["Inox 301", "stainless", "stainless-grade:301"],
    ["Inox 303", "stainless", "stainless-grade:303"],
    ["Titane grade 2", "titanium", "titanium-grade:2"],
    ["Titanium bar grade 5", "titanium/bar", "titanium-grade:5"],
    ["Niobium wire", "refractory/niobium"],
    ["MoRe47", "refractory/molybdenum-rhenium", "refractory-grade:more47"],
    ["Tantale", "refractory/tantalum"],
    ["Copper busbar", "copper/bar"],
    ["Iron powder 100 mesh", "raw/iron-powder"],
    ["Stainless steel wire mesh 100 mesh", "stainless mesh/wire-mesh", "material:stainless"],
    ["HBIS", ""],
    ["Long products", ""],
  ],
  "Tubes & Pipes": [
    ["PVC coated conduit", "steel/conduit", "finish:pvc-coated use:electrical"],
    ["PVC pipe", "plastic/pvc"],
    ["PVC Ball Valve", "plastic/pvc valves/ball"],
    ["PVC Pipe Extrusion Line", "machinery/extrusion"],
    ["Hose clamp", "fittings/clamps"],
    ["Rubber Water Suction Hose 3 Inch Steel Wire Spiral", "hoses/rubber", "bore:dn80 reinforcement:steel-spiral"],
    ["Fire Hose 2.5 inch with Storz Coupling", "hoses/fire"],
    ["Washing Machine Inlet Hose", "hoses/plumbing"],
    ["Hydraulic Hose 1/2 inch 5000 PSI", "hoses/hydraulic", "bore:dn15 working-pressure:5000psi"],
    ["GRP Pipe DN600 Fiberglass Reinforced Plastic", "composite", "bore:dn600"],
    ["API 5L X42 X52 Line Pipe", "steel/line-pipe", "line-pipe-grade:x42 line-pipe-grade:x52"],
    ["HDPE Pipe Ø110 mm PE100 SDR11", "plastic/pe", "diameter:110 sdr:11"],
    ["1/2 inch Steel Pipe", "steel", "bore:dn15", "bore:dn50"],
    ["5/8 inch Copper Tube", "copper", "", "bore:dn200"],
    ["Seamless pipe", "", "making:seamless"],
  ],
  "Industrial Parts": [
    ["Hex bolt M12x50", "fasteners/bolts", "bolt:hex thread-size:m12"],
    ["Deep Groove Ball Bearing 6204", "bearings/deep-groove", "bearing-number:6204"],
    ["Linear bearing LM8UU", "linear-motion/bearings"],
    ["Laser Cutting Machine", "machine-tools/laser-plasma"],
    ["Laser Cutting Service", "custom-parts/laser-cutting"],
    ["0.75kW AC Motor", "motors-drives/ac", "power:under-1"],
    ["750W Servo Motor", "motors-drives/servo", "power:under-1"],
    ["5/2 Way Solenoid Valve", "valves/solenoid pneumatics/valves", "ways:5-2-way", "ways:2-way"],
    ["Siemens PLC S7-1200", "automation/plc"],
    ["Renishaw plc", ""],
    ["John Crane", ""],
  ],
  Packaging: [
    ["Clear PET Juice Bottle 350ml Empty Plastic", "plastic/bottles", "material:pet capacity:350ml"],
    ["Automatic Paper Cup Making Machine", "machinery/making"],
    ["Machine Roll Stretch Film 500mm", "flexible/films/stretch"],
    ["Cosmetic tubes", "plastic/tubes"],
    ["PP Corrugated Sheet", "plastic/corrugated plastic/sheets", "material:pp"],
    ["Bouteille en verre 0,5 L", "glass/bottles", "capacity:500ml"],
    ["Lotion Pump 24/410", "closures/pumps", "neck:24"],
    ["Plastic Pallet Box 1200x1000x760", "transport/crates", "size:1200x1000"],
    ["Visy Corrugated Glass and Metal Packaging", "paper/corrugated glass metal"],
  ],
  Construction: [
    ["Portland slag cement", "cement/blended", "cement-type:slag"],
    ["Ciment Portland CEM I 42,5 R", "cement/portland", "cement-type:cem-i strength-class:42.5"],
    ["AAC wall panels", "masonry/aac"],
    ["Automatic Cement Brick Making Machine", "equipment/blocks"],
    ["Asphalt roofing shingles", "roofing/shingles"],
    ["Corrugated Galvanized Roofing Sheet 0.4mm", "roofing/sheets", "thickness:0.4"],
    ["Polycarbonate Hollow Sheet", "roofing/skylights"],
    ["Basalt Fiber Rebar", "structural-steel/composite-rebar"],
    ["Marble Look Porcelain Floor Tile", "flooring/tiles", "look:marble"],
    ["Fire Rated Steel Door", "doors-windows/fire"],
    ["Stainless Steel Door Handle", "doors-windows/hardware"],
    ["Kitchen Mixer", "sanitary/faucets"],
  ],
  "Cables & Electrical": [
    [
      "0.6/1KV Copper Conductor XLPE Insulated PVC Sheathed Steel Tape Armoured Power Cable YJV22 3x95mm2",
      "cables/power/low-voltage",
      "conductor:copper cores:3 cross-section:95 cable-voltage:0.6-1 insulation:xlpe sheath:pvc armor:sta",
      "insulation:pvc",
    ],
    ["Câble U1000 R2V 3G2,5 mm²", "cables/power/low-voltage", "cores:3 cross-section:2.5", "cross-section:5"],
    ["11kV 3 Core XLPE Insulated Aluminum Cable 185mm2", "cables/power/medium-voltage", "conductor:aluminum"],
    ["Aerial cable 16,25,35 mm2", "cables/overhead", "cross-section:35", "cross-section:5"],
    ["Welding Machine Cable 50mm2", "cables/special/welding", "cross-section:50"],
    ["Cable Making Machine Extrusion Line", "machinery/making"],
    ["Wire Mesh Cable Tray", "accessories/trays/mesh"],
    ["Suspension Clamp ADSS", "accessories/line-hardware"],
    ["RJ45 Connector Cat6 Pass Through", "connectors/data", "network-category:cat6"],
    ["Cosses tubulaires 16 à 400 mm²", "connectors/lugs", "cross-section:400", "current:16"],
    ["Red copper lug", "connectors/lugs", "material:copper", "color:red"],
    ["MCB 1P 16A 6kA C Curve", "low-voltage/mcb", "current:16 poles:1p breaking-capacity:6 curve:c"],
    ["Load Break Switch 24kV 630A", "medium-voltage/line-switches", "current:630"],
    ["Solar street light 60W All in One", "lighting/street lighting/solar", "wattage:60"],
    ["Paper Covered Rectangular Copper Wire", "winding", "wire-shape:rectangular"],
    ["Electrical products", ""],
  ],
};

describe.each(Object.entries(CASES))("%s", (category, cases) => {
  it.each(cases)("reads %s", (name, types, chips = "", not = "") => {
    const tags = productTags(category, name);
    const deepest = tags.filter((tag) => !tag.includes(":") && !tags.some((other) => other.startsWith(`${tag}/`)));
    expect(deepest.map((id) => id.slice(id.indexOf("/") + 1)).join(" ")).toBe(types);
    expect(tags).toEqual(expect.arrayContaining(chips.split(" ").filter(Boolean)));
    for (const tag of not.split(" ").filter(Boolean)) expect(tags).not.toContain(tag);
  });
});
