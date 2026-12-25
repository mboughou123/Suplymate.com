import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import resized from "@/data/card-photos.json";
import { cardPhotoUrl } from "@/lib/card-photo";

describe("card photos", () => {
  it("has the original and the small copy on disk for every listed photo", () => {
    const missing = resized.filter((url) => !existsSync(`public${url}`) || !existsSync(`public${cardPhotoUrl(url)}`));
    expect(missing).toEqual([]);
  });

  it("leaves photos without a small copy as they are", () => {
    expect(cardPhotoUrl("/images/suppliers/unknown/01.jpg")).toBe("/images/suppliers/unknown/01.jpg");
    expect(cardPhotoUrl(undefined)).toBeUndefined();
  });
});
