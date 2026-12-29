import { act, useState } from "react";
import { createRoot, type Root } from "react-dom/client";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import CategoryFilterChips from "@/components/CategoryFilterChips";
import { NO_CHOICE, type CategoryOptions, type FilterChoice } from "@/lib/filter-choice";
import en from "../../../messages/en.json";

const options: CategoryOptions = {
  id: "metals",
  category: "Steel & Metals",
  types: [
    { id: "metals/steel", name: "Steel" },
    { id: "metals/steel/plate", name: "Plate" },
    { id: "metals/steel/plate/wear", name: "Wear-resistant" },
    { id: "metals/steel/rebar", name: "Rebar" },
    { id: "metals/titanium", name: "Titanium" },
  ],
  attributes: [
    { id: "hardness:500", name: "500 HBW", under: ["metals/steel/plate/wear"] },
    { id: "shape:round", name: "Round shape" },
  ],
};

/** A row of `length` attribute chips: "Color 1", "Color 2" and so on. */
const colors = (length: number): CategoryOptions => ({
  ...options,
  attributes: Array.from({ length }, (_, i) => ({ id: `color:${i + 1}`, name: `Color ${i + 1}` })),
});

let choice: FilterChoice;
let root: Root;
const host = document.createElement("div");

function Page({ options }: { options: CategoryOptions }) {
  const [state, setState] = useState(NO_CHOICE);
  choice = state;
  return (
    <NextIntlClientProvider locale="en" messages={en}>
      <CategoryFilterChips
        options={options}
        choice={state}
        onChange={(patch) => setState((prev) => ({ ...prev, ...patch }))}
        className="mt-3"
      />
    </NextIntlClientProvider>
  );
}

const chips = (row: string) =>
  [...host.querySelectorAll<HTMLButtonElement>(`[aria-label="${row}"] button`)].map(
    (b) => (b.getAttribute("aria-pressed") === "true" ? "*" : "") + b.textContent,
  );
const click = (name: string) =>
  act(async () => [...host.querySelectorAll("button")].find((b) => b.textContent === name)!.click());

const show = (shown: CategoryOptions) => act(async () => root.render(<Page options={shown} />));

beforeEach(async () => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  root = createRoot(host);
  await show(options);
});
afterEach(() => act(async () => root.unmount()));

describe("CategoryFilterChips", () => {
  it("opens one level at a time and goes back on the picked chip", async () => {
    expect(chips("Type")).toEqual(["Steel", "Titanium"]);
    await click("Steel");
    expect(chips("Type")).toEqual(["*Steel", "Plate", "Rebar"]);
    await click("Plate");
    expect(chips("Type")).toEqual(["*Steel", "*Plate", "Wear-resistant"]);
    await click("Plate");
    expect(chips("Type")).toEqual(["*Steel", "Plate", "Rebar"]);
    await click("Steel");
    expect(choice.type).toBe("");
  });

  it("keeps the neighbours of a type without sub-types in view", async () => {
    await click("Steel");
    await click("Rebar");
    expect(chips("Type")).toEqual(["*Steel", "Plate", "*Rebar"]);
  });

  it("switches attributes on and off, and drops a grade with its type", async () => {
    await click("Steel");
    await click("Plate");
    await click("Wear-resistant");
    await click("500 HBW");
    await click("Round shape");
    expect(choice.attributes).toEqual(["hardness:500", "shape:round"]);
    await click("Wear-resistant");
    expect(choice).toEqual({ type: "metals/steel/plate", attributes: ["shape:round"] });
    await click("Round shape");
    expect(choice.attributes).toEqual([]);
  });

  it("folds a long row, and keeps a picked chip in view", async () => {
    await show(colors(17));
    expect(chips("Attributes")).toHaveLength(13);
    expect(chips("Attributes").slice(-2)).toEqual(["Color 12", "Show more"]);
    await click("Show more");
    expect(chips("Attributes")).toHaveLength(18);
    await click("Color 15");
    await click("Show less");
    expect(chips("Attributes").slice(-3)).toEqual(["Color 12", "*Color 15", "Show more"]);
  });

  it("folds again in another category", async () => {
    await show(colors(17));
    await click("Show more");
    await show({ ...colors(17), id: "pipes" });
    expect(chips("Attributes")).toHaveLength(13);
  });

  it("shows a row of 16 chips whole", async () => {
    await show(colors(16));
    expect(chips("Attributes")).toHaveLength(16);
  });
});
