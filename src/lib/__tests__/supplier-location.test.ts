// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

const chatCompletion = vi.fn<(o: { messages: { role: string; content: string }[] }) => Promise<string>>();
vi.mock("@/lib/openai", async (original) => ({
  ...(await original<typeof import("@/lib/openai")>()),
  isOpenAiConfigured: () => true,
  chatCompletion: (o: { messages: { role: string; content: string }[] }) => chatCompletion(o),
}));

import { runAssistant } from "@/lib/ai/aiService";
import { parseRequirement } from "@/lib/ai/requirement-parser";
import { locationForModel, noteUnconfirmedRegion, removeInventedRegions, unconfirmedRegion } from "@/lib/ai/supplier-location";
import { scoreSupplierMatch } from "@/lib/ai/supplier-matching";
import type { Supplier } from "@/data/suppliers";

const US = "United States";
const kaiser = { name: "Kaiser Aluminum Corporation", location: "Franklin, United States", country: US };
const texan = { name: "Lone Star Metals", location: "Austin, TX, United States", country: US };
const CALIFORNIA = "Find aluminum suppliers in California.";
const EXTRUSIONS = "Find suppliers of aluminum extrusions in the United States.";

describe("location given to the model", () => {
  it("is the stored text, and says when no state is stored", () => {
    expect(locationForModel(kaiser)).toBe("Franklin, United States (state/province not listed)");
    expect(locationForModel(texan)).toBe("Austin, TX, United States");
    expect(locationForModel({ location: "Michigan City, United States", country: US })).toMatch(/not listed/);
    expect(locationForModel({ location: "Angul (Jindal Nagar), Odisha, India", country: "India" })).not.toMatch(/not listed/);
    expect(locationForModel({ location: "Milan, Italy", country: "Italy" })).toBe("Milan, Italy");
    expect(locationForModel({ location: undefined, country: null })).toBe("not listed");
  });
});

describe("a request for a US state", () => {
  it("is unconfirmed for a listing with only city and country", () => {
    for (const q of [CALIFORNIA, "aluminum in california", "aluminum suppliers in CA"]) {
      expect(unconfirmedRegion(kaiser, q), q).toBe("California");
    }
    expect(unconfirmedRegion(kaiser, "suppliers in West Virginia")).toBe("West Virginia");
    expect(unconfirmedRegion(kaiser, "aluminum from Texas delivered to Ohio")).toBe("Texas");
  });

  it("is settled when a state is listed, and does not concern other cases", () => {
    expect(unconfirmedRegion(texan, CALIFORNIA)).toBeNull();
    expect(unconfirmedRegion(kaiser, EXTRUSIONS)).toBeNull();
    expect(unconfirmedRegion(kaiser, "10 tons of aluminum delivered to California")).toBeNull();
    expect(unconfirmedRegion({ name: "X", location: "Milan, Italy", country: "Italy" }, CALIFORNIA)).toBeNull();
    expect(unconfirmedRegion({ name: "X", location: "New York, United States", country: US }, "suppliers in New York")).toBeNull();
  });

  it("shows as a gap, never as 'not located in'", () => {
    const s = { id: "k", industry: "Metal", category: "Steel & Metals", city: "Franklin", products: ["Extruded aluminum"], ...kaiser } as unknown as Supplier;
    for (const q of [CALIFORNIA, "aluminum suppliers in CA"]) {
      const gaps = scoreSupplierMatch(s, parseRequirement(q))!.gaps.join("; ");
      expect(gaps, q).toContain("State not listed: ask whether they are in California");
      expect(gaps, q).not.toContain("Not located in");
    }
  });
});

describe("removeInventedRegions", () => {
  const fix = (reply: string, shown = [kaiser]) => removeInventedRegions(reply, shown);

  it("puts the stored location back", () => {
    const cases: [string, string][] = [
      ["Kaiser Aluminum Corporation (Franklin, PA)", "Kaiser Aluminum Corporation (Franklin, United States)"],
      ["It is located in Franklin, California.", "It is located in Franklin, United States."],
      ["It is in Franklin, TN, USA.", "It is in Franklin, United States."],
      ["Franklin (Tennessee), United States", "Franklin, United States"],
      ["Kaiser Aluminum (California) fits.", "Kaiser Aluminum (Franklin, United States) fits."],
      ["Kaiser Aluminum is based in California.", "Kaiser Aluminum is based in Franklin, United States."],
      ["Kaiser Aluminum is a California-based mill.", "Kaiser Aluminum is a United States-based mill."],
    ];
    for (const [said, stored] of cases) expect(fix(said)).toBe(stored);
  });

  it("leaves true statements alone", () => {
    for (const ok of [
      "Kaiser Aluminum (Franklin, United States) lists no state.",
      "I can't confirm that Kaiser Aluminum is located in California.",
      "You asked for suppliers based in California.",
      "Delivery to California is worth asking about.",
      "They can deliver to Franklin, PA.",
    ]) {
      expect(fix(ok)).toBe(ok);
    }
    const stored = "Lone Star Metals (Austin, TX) and Lone Star Metals in Texas.";
    expect(fix(stored, [texan])).toBe(stored);
    const pair = "Kaiser Aluminum and Lone Star Metals, based in Texas.";
    expect(fix(pair, [kaiser, texan])).toBe(pair);
    const cities = "Mills in Franklin, Washington and Austin.";
    expect(fix(cities, [kaiser, { name: "Danaher", location: "Washington, United States", country: US }])).toBe(cities);
  });

  it("covers provinces outside the US", () => {
    expect(fix("Pune, Maharashtra, India", [{ name: "Bharat Forge", location: "Pune, India", country: "India" }])).toBe("Pune, India");
    expect(fix("Edmonton, AB", [{ name: "Prairie Pipe", location: "Edmonton, Canada", country: "Canada" }])).toBe("Edmonton, Canada");
  });

  it("checks a supplier from an earlier answer once the reply names it", () => {
    expect(removeInventedRegions("Kaiser Aluminum is in Franklin, PA.", [], [kaiser])).toBe("Kaiser Aluminum is in Franklin, United States.");
    expect(removeInventedRegions("Franklin, PA", [], [kaiser])).toBe("Franklin, PA");
  });
});

describe("noteUnconfirmedRegion", () => {
  it("is added once, only when the reply does not say it", () => {
    const noted = noteUnconfirmedRegion("Kaiser stands out.", [kaiser, texan], CALIFORNIA);
    expect(noted).toContain("No state or province is listed for Kaiser Aluminum Corporation, so I can't confirm a location in California.");
    expect(noteUnconfirmedRegion(noted, [kaiser], CALIFORNIA)).toBe(noted);
    expect(noteUnconfirmedRegion("Kaiser stands out.", [kaiser], EXTRUSIONS)).toBe("Kaiser stands out.");
  });
});

describe("Mate on the two questions reported from the live site", () => {
  beforeEach(() => chatCompletion.mockReset());

  it.each([
    [CALIFORNIA, "**Kaiser Aluminum Corporation** (Franklin, PA) makes extrusions."],
    [EXTRUSIONS, "Kaiser Aluminum Corporation is a verified mill located in Franklin, California."],
  ])("%s", async (message, invented) => {
    chatCompletion.mockResolvedValue(invented);
    const { reply } = await runAssistant({ message, history: [] });
    const sent = chatCompletion.mock.calls[0][0].messages.map((m) => m.content).join("\n");
    expect(sent).toContain("Kaiser Aluminum Corporation | location: Franklin, United States (state/province not listed)");
    expect(sent).toContain("Never add, guess or complete a state");
    expect(reply).toContain("Franklin, United States");
    expect(reply).not.toMatch(/Franklin, (PA|California)/);
    if (message === CALIFORNIA) expect(reply).toMatch(/No state or province is listed for .*Kaiser/);
    else expect(reply).not.toContain("California");
  });

  it("keeps English out of an answer on a translated page", async () => {
    chatCompletion.mockResolvedValue("Kaiser Aluminum Corporation (Franklin, PA) convient.");
    const { reply, blocks } = await runAssistant({ message: "Fournisseurs d'aluminium en Californie", parseAs: CALIFORNIA, history: [], locale: "fr" });
    expect(reply).toBe("Kaiser Aluminum Corporation (Franklin, United States) convient.");
    const found = blocks.find((b) => b.type === "supplier_matches");
    const kaiserMatch = found?.type === "supplier_matches" ? found.matches.find((m) => m.supplier.id === "kaiser-aluminum") : undefined;
    expect(kaiserMatch?.gaps[0]).toMatch(/^California : État ou province non indiqué/);
  });
});
