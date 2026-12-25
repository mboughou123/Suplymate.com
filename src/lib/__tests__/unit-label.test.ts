import { describe, expect, it } from "vitest";
import { unitLabel } from "@/lib/unit-label";

const ar = { tonne: "طن", index: "نقطة مؤشر" };

describe("unitLabel", () => {
  it("translates tonnes and index points and leaves other units alone", () => {
    const t = (key: "tonne" | "index") => ar[key];
    expect(unitLabel("USD/ton", t)).toBe("USD/طن");
    expect(unitLabel("Index pts", t)).toBe("نقطة مؤشر");
    expect(unitLabel("USD/kg", t)).toBe("USD/kg");
  });
});
