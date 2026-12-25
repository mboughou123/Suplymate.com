// @vitest-environment node
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";

const model = vi.hoisted(() => ({ on: false, chat: vi.fn(), vision: vi.fn() }));
vi.mock("@/lib/openai", async (original) => ({
  ...(await original<typeof import("@/lib/openai")>()),
  isOpenAiConfigured: () => model.on,
  chatCompletion: model.chat,
  chatVision: model.vision,
  logOpenAiError: () => {},
}));
// No database: the directory falls back to the built-in catalogue.
vi.mock("@/lib/prisma", () => ({ prisma: { supplier: { findMany: async () => Promise.reject(new Error("offline")) } } }));

import { ATTACHMENT_MAX_BYTES, readAttachment } from "@/lib/ai/attachment";
import { loadMateCopy } from "@/lib/ai/mate-copy";
import { listInMessage, matchRequest, readRequest, requestReply } from "@/lib/ai/request-list";
import { getSuppliersFromDb } from "@/lib/data-service";

const fixture = (name: string) => new File([readFileSync(join(__dirname, "fixtures", name))], name);
const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

beforeEach(() => {
  model.on = false;
  model.chat.mockReset();
  model.vision.mockReset();
});

describe("reading a parts list", () => {
  it.each(["parts-list.xlsx", "parts-list.docx", "parts-list.pdf"])("%s gives the same items", async (name) => {
    const r = await readRequest(await readAttachment(fixture(name)), "");
    expect(r.items.map((i) => [i.item, i.dimensions, i.quantity])).toEqual([
      ["Galvanized steel sheet", "1200 x 2400 x 2 mm", "500 pcs"],
      ["Hex bolt", "M10 x 40", "2000 pcs"],
      ["Ball bearing 6204", null, "300 pcs"],
      ["Aluminium profile", "40x40", "1200 m"],
      ["HDPE pipe", "DN110", "800 m"],
      ["Safety gloves", null, "100 pairs"],
    ]);
    expect(r.destination).toMatch(/Casablanca|Dubai/);
  });

  it("reads a Windows CSV with semicolons and accents", async () => {
    const csv = Buffer.from("Désignation;Quantité;Unité\n\"Tube inox 316L; Ø 60 mm\";200;m\nRoulement 6204;50;pcs\n", "latin1");
    const r = await readRequest(await readAttachment(new File([csv], "liste.csv")), "");
    expect(r.items.map((i) => [i.item, i.dimensions, i.quantity])).toEqual([
      ["Tube inox 316L", "Ø 60 mm", "200 m"],
      ["Roulement 6204", null, "50 pcs"],
    ]);
  });

  it("explains files it cannot use", async () => {
    await expect(readAttachment(new File(["MZ\0\0"], "a.exe"))).rejects.toThrow(/can read Excel/);
    await expect(readAttachment(new File(["%PDF-1.4 x"], "a.pdf"))).rejects.toThrow(/couldn't open/);
    await expect(readAttachment(new File([], "a.txt"))).rejects.toThrow(/empty/);
    await expect(readAttachment(new File([new Uint8Array(ATTACHMENT_MAX_BYTES + 1)], "a.txt"))).rejects.toThrow(/too large/);
  });
});

describe("with a model", () => {
  const reply = JSON.stringify({
    items: [{ item: "Tôle galvanisée", dimensions: "2 mm", quantity: 500, search: "galvanized steel sheet" }, { item: "" }],
    destination: "Casablanca",
    source_country: null,
    deadline: null,
  });

  it("reads a photo, and flags lines it could not use", async () => {
    model.on = true;
    model.vision.mockResolvedValue("```json\n" + reply + "\n```");
    const r = await readRequest(await readAttachment(new File([PNG], "photo.png")), "only suppliers from Turkey");
    expect(r.items).toHaveLength(1);
    expect(r.items[0].quantity).toBe("500");
    expect(r.incomplete).toBe(true);
    expect(r.sourceCountry).toMatch(/T(u|ü)rk/);
  });

  // What GPT-4o mini returned for this file: grades of lines 1, 4 and 5 lost.
  it("restores grades the model left out of a table", async () => {
    model.on = true;
    const seen = [
      ["Galvanized steel sheet", null, "1200 x 2400 x 2 mm", "500 pcs"],
      ["Hex bolt", "8.8", "M10 x 40", "2000 pcs"],
      ["Ball bearing", "6204", null, "300 pcs"],
      ["Aluminium profile", null, "40 x 40", "1200 m"],
      ["HDPE pipe", null, "DN110", "800 m"],
      ["Safety gloves", "EN388", null, null],
    ].map(([item, grade, dimensions, quantity]) => ({ item, grade, dimensions, quantity }));
    model.chat.mockResolvedValue(JSON.stringify({ items: seen }));
    const file = await readAttachment(fixture("parts-list.xlsx"));
    const r = await readRequest(file, "");
    expect(r.items.map((i) => i.grade)).toEqual(["DX51D", "8.8", null, "6063", "PE100", "EN388"]);
    expect(r.items[5].quantity).toBe("100 pairs");
    expect(r.incomplete).toBe(false);

    // A dropped line is flagged, and the others still get the right grade.
    model.chat.mockResolvedValue(JSON.stringify({ items: seen.slice(1) }));
    const short = await readRequest(file, "");
    expect(short.incomplete).toBe(true);
    expect(short.items.map((i) => i.grade)).toEqual(["8.8", null, "6063", "PE100", "EN388"]);
  });

  // Copied from the live site, 24 December 2026.
  it("checks the live model's answer against the file", async () => {
    model.on = true;
    model.chat.mockResolvedValue(JSON.stringify({ items: [
      { item: "Galvanized steel sheet", material: "steel", grade: "DX51D", dimensions: "1200 x 2400 x 2 mm", quantity: "500 pcs", search: "galvanized steel sheet" },
      { item: "Hex bolt", material: "steel", grade: "8.8", dimensions: "M10 x 40", quantity: "2000 pcs", search: "steel hex bolt" },
      { item: "Ball bearing", material: null, grade: null, dimensions: null, quantity: "300 pcs", search: "ball bearing" },
      { item: "Aluminium profile", material: "aluminium", grade: "6063", dimensions: "40 x 40", quantity: "1200 m", search: "aluminium profile" },
      { item: "HDPE pipe", material: "HDPE", grade: "PE100", dimensions: "DN110", quantity: "800 m", search: "HDPE pipe" },
      { item: "Safety gloves", material: null, grade: "EN388", dimensions: null, quantity: "100 pairs", search: "safety gloves" },
    ] }));
    const r = await readRequest(await readAttachment(fixture("parts-list.xlsx")), "");
    expect(r.items.map((i) => i.item)).toEqual(["Galvanized steel sheet", "Hex bolt", "Ball bearing 6204", "Aluminium profile", "HDPE pipe", "Safety gloves"]);
    expect(r.items.map((i) => i.material)).toEqual(["steel", null, null, "aluminium", "HDPE", null]);
    const block = matchRequest(await getSuppliersFromDb(), r, null);
    expect(block.items.map((i) => i.matches.length)).toEqual([3, 3, 3, 2, 2, 0]);
    expect(block.items[1].matches.map((m) => m.supplier.name)).toContain("Bulten AB");
    expect(block.combined[0].items).toEqual([1, 2]);
  });

  it("never gives an item the grade of a similar line", async () => {
    model.on = true;
    const csv = "Item,Grade,Thickness (mm),Qty\nSteel sheet,S235,2,10\nSteel sheet,S355,5,20\nSteel bar,C45,20,5\n";
    const file = await readAttachment(new File([csv], "a.csv"));
    model.chat.mockResolvedValue(JSON.stringify({ items: [{ item: "Steel sheet", dimensions: "2 mm" }, { item: "Steel sheet", dimensions: "5 mm" }, { item: "Steel bar" }] }));
    expect((await readRequest(file, "")).items.map((i) => i.grade)).toEqual(["S235", "S355", "C45"]);
    model.chat.mockResolvedValue(JSON.stringify({ items: [{ item: "Steel sheet", dimensions: "5 mm" }, { item: "Steel bar" }] }));
    expect((await readRequest(file, "")).items.map((i) => i.grade)).toEqual([null, "C45"]);
  });

  it("falls back to the built-in reader when the model fails", async () => {
    model.on = true;
    model.chat.mockRejectedValue(new Error("down"));
    const r = await readRequest(await readAttachment(fixture("parts-list.xlsx")), "");
    expect(r.items).toHaveLength(6);
  });

  it("asks for another format when a photo cannot be read", async () => {
    const photo = await readAttachment(new File([PNG], "photo.png"));
    await expect(readRequest(photo, "")).rejects.toThrow(/couldn't read this photo/);
  });
});

describe("matching each item", () => {
  it("offers the right kind of supplier, or none", async () => {
    const request = await readRequest(await readAttachment(fixture("parts-list.xlsx")), "");
    const block = matchRequest(await getSuppliersFromDb(), request, "parts-list.xlsx");
    const names = block.items.map((i) => i.matches.map((m) => m.supplier.name).join(" | "));
    expect(names[0]).not.toMatch(/Tubes/);
    expect(names[1]).toMatch(/Bulten/);
    expect(names[2]).toMatch(/SKF/);
    expect(names[3]).toMatch(/Alumin/);
    expect(names[3]).not.toMatch(/Cable/);
    expect(names[5]).toBe("");
    const text = requestReply(block, (await loadMateCopy("en")).t);
    expect(text).toContain("5 of them have a matching supplier");
    expect(text).toContain("6. Safety gloves, EN388, 100 pairs: no listed supplier yet");
  });
});

describe("when the model words the search itself", () => {
  const suppliersOf = async (item: string, search: string, material: string | null = null) => {
    const request = { items: [{ item, material, grade: null, dimensions: null, quantity: null, search }], incomplete: false, destination: null, sourceCountry: null, deadline: null };
    return matchRequest(await getSuppliersFromDb(), request, null).items[0].matches.map((m) => m.supplier.name).sort();
  };

  it("gives the same bolt suppliers whether or not it adds steel", async () => {
    const plain = await suppliersOf("Hex bolt M10 x 40", "hex bolt");
    expect(plain).toHaveLength(3);
    for (const search of ["steel hex bolt", "steel bolt", "hexagon bolt"]) expect(await suppliersOf("Hex bolt M10 x 40", search)).toEqual(plain);
  });

  it("keeps to the material when the buyer names it", async () => {
    const stated = await suppliersOf("Steel hex bolt", "steel hex bolt");
    expect(stated).not.toContain("Bulten AB");
    expect(await suppliersOf("Hex bolt", "steel hex bolt", "Steel")).toEqual(stated);
  });

  it("does not repeat a size that is already in the name", async () => {
    model.on = true;
    model.chat.mockResolvedValue(JSON.stringify({ items: [
      { item: "Hex bolt M10 x 40", grade: "8.8", dimensions: "M10 x 40" },
      { item: "Steel sheet 1200 x 2400", dimensions: "1200 x 2400 x 2 mm" },
      { item: "Pipe DN110", dimensions: "6 m" },
    ] }));
    const r = await readRequest(await readAttachment(new File(["any text at all"], "a.txt")), "");
    expect(r.items.map((i) => i.item)).toEqual(["Hex bolt", "Steel sheet", "Pipe DN110"]);
  });
});

describe("a list typed in the chat", () => {
  it("is split into items", () => {
    const r = listInMessage("I need galvanized steel sheet, M10 bolts and ball bearings delivered to Casablanca");
    expect(r?.items.map((i) => i.item)).toEqual(["galvanized steel sheet", "bolts", "ball bearings"]);
    expect(r?.destination).toBe("Casablanca");
    expect(listInMessage("steel pipes and valves from Turkey")?.items).toHaveLength(2);
  });

  it.each([
    "Find aluminum suppliers in California.",
    "I need 10 tons of steel delivered to San Diego.",
    "I want to build a house. What materials do I need?",
    "Compare steel, aluminum and stainless prices.",
    "Hi, I am Sara, I need steel",
  ])("leaves an ordinary question alone: %s", (q) => expect(listInMessage(q)).toBeNull());
});
