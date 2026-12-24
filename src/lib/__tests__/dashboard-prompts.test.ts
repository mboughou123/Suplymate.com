import { readFileSync } from "fs";
import { describe, expect, it } from "vitest";
import { routing } from "@/i18n/routing";
import { parseRequirement } from "@/lib/ai/requirement-parser";

// The dashboard's suggested questions are sent to Mate as written, so Mate has
// to understand them in every language.
describe.each([...routing.locales])("Mate's suggested questions in %s", (locale) => {
  const { mate } = JSON.parse(readFileSync(`messages/${locale}.json`, "utf8")).dashboard;
  const read = (text: string) => JSON.stringify(parseRequirement(text));

  it("name a material Mate recognises", () => {
    expect(read(mate.prompt1)).toContain("Stainless Steel");
    expect(read(mate.prompt1)).toContain("Turkey");
    expect(read(mate.prompt2)).toContain("Copper");
    expect(read(mate.prompt3)).toMatch(/Alumin/);
  });

  it("are read as supplier, price and quote questions", () => {
    const intents = [mate.prompt1, mate.prompt2, mate.prompt3].map((p: string) => parseRequirement(p).intent);
    expect(intents).toEqual(["find_suppliers", "price", "rfq"]);
  });
});
