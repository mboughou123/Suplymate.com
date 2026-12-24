import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { EXAMPLE_ACCOUNTS, EXAMPLE_FOLLOWS, EXAMPLE_POSTS } from "@/data/network-examples";
import { isExampleAccount, validateNetworkPost, validateNetworkReply } from "@/lib/network-shared";
import { packSuppliers } from "@/data/pack-catalog";

const slugs = new Set(EXAMPLE_ACCOUNTS.map((a) => a.id.replace("example-", "")));

describe("network examples", () => {
  it("labels every example account and no real one", () => {
    for (const a of EXAMPLE_ACCOUNTS) expect(isExampleAccount(a.id), a.id).toBe(true);
    expect(isExampleAccount("cm4x1y2z30000abcdexample")).toBe(false);
  });

  it("has a picture file for every account", () => {
    for (const a of EXAMPLE_ACCOUNTS) expect(existsSync(resolve("public", a.image.slice(1))), a.image).toBe(true);
  });

  it("does not reuse the name of a supplier in the directory", () => {
    const real = new Set(packSuppliers.map((s) => s.name.toLowerCase()));
    for (const a of EXAMPLE_ACCOUNTS) expect(real.has((a.company ?? a.name).toLowerCase()), a.id).toBe(false);
  });

  it("follows the same rules as posts and replies written by members", () => {
    for (const p of EXAMPLE_POSTS) {
      expect(validateNetworkPost(p).ok, p.id).toBe(true);
      for (const r of p.replies) expect(validateNetworkReply(r.body).ok, p.id).toBe(true);
    }
  });

  it("only refers to accounts that exist, with replies in order after the post", () => {
    expect(new Set(EXAMPLE_POSTS.map((p) => p.id)).size).toBe(EXAMPLE_POSTS.length);
    for (const p of EXAMPLE_POSTS) {
      for (const s of [p.by, ...p.likedBy, ...p.replies.map((r) => r.by)]) expect(slugs.has(s), `${p.id}: ${s}`).toBe(true);
      expect(new Set(p.likedBy).size).toBe(p.likedBy.length);
      const times = [p.hoursAgo, ...p.replies.map((r) => r.hoursAgo)];
      expect(times).toEqual([...times].sort((a, b) => b - a));
    }
    for (const [from, to] of Object.entries(EXAMPLE_FOLLOWS)) {
      expect(slugs.has(from)).toBe(true);
      for (const s of to) expect(slugs.has(s) && s !== from, `${from} -> ${s}`).toBe(true);
    }
  });
});
