import { describe, it, expect } from "vitest";
import {
  COLLECTIONS,
  collectionLinks,
  getCollection,
  getCollectionKeywords,
  getCollectionSlugs,
  getCollectionTitle,
  isCollectionSlug,
} from "@/lib/collections";

describe("collections helpers", () => {
  it("returns known collection metadata", () => {
    expect(getCollectionSlugs()).toEqual(Object.keys(COLLECTIONS));
    expect(getCollection("t-shirts")).toEqual(COLLECTIONS["t-shirts"]);
    expect(getCollectionTitle("t-shirts")).toBe("T-Shirts");
    expect(getCollectionKeywords("kids")).toEqual(["baby"]);
    expect(getCollection("hoodies")?.keywords).toContain("hoodie");
  });

  it("rejects unknown keys including prototype properties", () => {
    expect(isCollectionSlug("t-shirts")).toBe(true);
    expect(isCollectionSlug("constructor")).toBe(false);
    expect(isCollectionSlug("__proto__")).toBe(false);
    expect(getCollection("constructor")).toBeUndefined();
    expect(getCollectionTitle("nope")).toBeUndefined();
    expect(getCollectionKeywords("nope")).toBeUndefined();
  });

  it("builds sidebar links for every collection", () => {
    const links = collectionLinks();
    expect(links).toHaveLength(getCollectionSlugs().length);
    expect(links[0]).toEqual({ title: "T-Shirts", path: "/search/t-shirts" });
    for (const link of links) {
      const slug = link.path.replace("/search/", "");
      expect(isCollectionSlug(slug)).toBe(true);
    }
  });
});
