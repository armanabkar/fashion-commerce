import { describe, it, expect } from "vitest";
import {
  fetchProducts,
  getAllProducts,
  getProductByHandle,
  homepageItems,
  products,
  product as detailedProduct,
} from "@/lib/demo-data";

describe("catalog helpers", () => {
  describe("getAllProducts", () => {
    it("de-duplicates products by handle", () => {
      const all = getAllProducts();
      const handles = all.map((item) => item.handle);

      expect(new Set(handles).size).toBe(handles.length);
      expect(handles).toContain("Acme-Baby-Cap");
      expect(handles).toContain("Acme-Drawstring-TShirt");
    });
  });

  describe("getProductByHandle", () => {
    it("returns the detailed fixture for its own handle", () => {
      const found = getProductByHandle(detailedProduct.handle);
      expect(found).toBe(detailedProduct);
      expect(found?.variants).toHaveLength(4);
    });

    it("returns undefined for an unknown handle", () => {
      expect(getProductByHandle("does-not-exist")).toBeUndefined();
    });

    it("synthesises a gallery image and default variant for catalog items", () => {
      const found = getProductByHandle("Acme-Drawstring-TShirt");
      expect(found).toBeDefined();
      expect(found?.images).toEqual([
        { url: "/images/7.webp", altText: "Acme Drawstring T-Shirt" },
      ]);
      expect(found?.variants).toHaveLength(1);
      expect(found?.variants[0]?.id).toBe("Acme-Drawstring-TShirt--default");
      expect(found?.variants[0]?.price).toEqual({
        amount: "20",
        currencyCode: "USD",
      });
    });
  });

  describe("fetchProducts", () => {
    it("filters products by a case-insensitive query", async () => {
      const result = await fetchProducts({ query: "mug" });
      expect(result.length).toBeGreaterThan(0);
      for (const item of result) {
        expect(`${item.title} ${item.handle}`.toLowerCase()).toContain("mug");
      }
    });

    it("returns an empty list when nothing matches", async () => {
      await expect(fetchProducts({ query: "zzz-not-found" })).resolves.toEqual(
        []
      );
    });

    it("searches homepage and detailed fixtures, not just base products", async () => {
      const result = await fetchProducts({ query: "drawstring" });
      const handles = result.map((item) => item.handle);
      expect(handles).toContain("Acme-Drawstring-TShirt");
      expect(handles).toContain("Acme-Drawstring-Bag");
    });

    it("sorts by price ascending and descending", async () => {
      const ascending = await fetchProducts({
        sortKey: "PRICE",
        reverse: false,
      });
      const descending = await fetchProducts({
        sortKey: "PRICE",
        reverse: true,
      });

      const prices = (list: typeof ascending) =>
        list.map((item) => Number.parseFloat(item.price));

      expect(prices(ascending)).toEqual(
        [...prices(ascending)].sort((a, b) => a - b)
      );
      expect(prices(descending)).toEqual(
        [...prices(descending)].sort((a, b) => b - a)
      );
      expect(ascending[0]?.price).toBe(descending.at(-1)?.price);
    });

    it("does not mutate the exported products array", async () => {
      const before = products.map((item) => item.handle);
      await fetchProducts({ sortKey: "PRICE", reverse: true });
      expect(products.map((item) => item.handle)).toEqual(before);
      expect(homepageItems.length).toBe(3);
    });
  });
});
