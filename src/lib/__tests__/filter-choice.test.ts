import { describe, expect, it } from "vitest";
import { matchesChoice, NO_CHOICE, openOptions, suits, type CategoryOptions, type FilterChoice } from "@/lib/filter-choice";

const option = (id: string, ...under: string[]) => ({ id, name: id, under: under.length ? under : undefined });
const options: CategoryOptions = {
  id: "metals",
  category: "Steel & Metals",
  types: ["metals/steel", "metals/steel/plate", "metals/steel/rebar", "metals/titanium"].map((id) => option(id)),
  attributes: [
    option("hardness:500", "metals/steel/plate"),
    option("shape:round"),
    option("shape:square"),
    option("finish:galvanized"),
  ],
};
const plate500 = ["metals/steel", "metals/steel/plate", "hardness:500"];
const plate = ["metals/steel", "metals/steel/plate", "finish:galvanized"];
const roundRebar = ["metals/steel", "metals/steel/rebar", "shape:round"];
const squareRebar = ["metals/steel", "metals/steel/rebar", "shape:square"];

const open = (results: string[][][], choice: Partial<FilterChoice> = {}) => {
  const { types, attributes } = openOptions(options, results, { ...NO_CHOICE, ...choice });
  return [...types, ...attributes].map((o) => o.id);
};

describe("matchesChoice", () => {
  it("wants the type and one pick from each attribute, on the same product", () => {
    expect(matchesChoice([], NO_CHOICE)).toBe(true);
    expect(matchesChoice(plate, { type: "metals/steel", attributes: [] })).toBe(true);
    expect(matchesChoice(plate, { type: "metals/steel/rebar", attributes: [] })).toBe(false);
    const either = { type: "", attributes: ["shape:round", "shape:square"] };
    expect(matchesChoice(roundRebar, either)).toBe(true);
    expect(matchesChoice(plate, either)).toBe(false);
    expect(matchesChoice(roundRebar, { type: "", attributes: ["shape:round", "finish:galvanized"] })).toBe(false);
  });
});

describe("suits", () => {
  it("offers a chip under each of its types and below them", () => {
    const coating = option("coating:z275", "metals/steel/flat", "metals/steel/wire");
    const under = (type: string) => suits(coating, type);
    expect(["metals/steel/flat", "metals/steel/flat/coated", "metals/steel/wire"].filter(under)).toHaveLength(3);
    expect(["", "metals/steel", "metals/steel/wire-rod"].filter(under)).toEqual([]);
    expect(suits(option("shape:round"), "")).toBe(true);
  });
});

describe("openOptions", () => {
  const suppliers = [[plate500, roundRebar], [plate], [squareRebar], [[]]];

  it("offers only what leads to a result, and grades only under their type", () => {
    expect(open(suppliers)).toEqual([
      "metals/steel",
      "metals/steel/plate",
      "metals/steel/rebar",
      "shape:round",
      "shape:square",
      "finish:galvanized",
    ]);
    expect(open(suppliers, { type: "metals/steel/plate" })).toEqual([
      "metals/steel",
      "metals/steel/plate",
      "metals/steel/rebar",
      "hardness:500",
      "finish:galvanized",
    ]);
  });

  it("does not join two products of one supplier into a match", () => {
    expect(open(suppliers, { type: "metals/steel/plate" })).not.toContain("shape:round");
  });

  it("leaves out a chip that every result carries, unless it is picked", () => {
    expect(open([[plate]])).toEqual(["metals/steel", "metals/steel/plate"]);
    expect(open([[plate]], { attributes: ["finish:galvanized"] })).toContain("finish:galvanized");
  });

  it("still offers the other values of an attribute, and the way back from a type", () => {
    const picked = open(suppliers, { type: "metals/steel/rebar", attributes: ["shape:round"] });
    expect(picked).toEqual(["metals/steel", "metals/steel/rebar", "shape:round", "shape:square"]);
  });
});
