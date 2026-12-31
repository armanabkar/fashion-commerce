import { describe, it, expect } from "vitest";
import {
  discountPercent,
  freeShippingProgress,
  productBadge,
  productCompareAtAmount,
  rankRelatedProducts,
} from "@/lib/utils";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/constants";
import { getAllProducts } from "@/lib/demo-data";
import type { Product } from "@/lib/types";

const product = (overrides: Partial<Product> = {}): Product => ({
  id: "1",
  handle: "item",
  title: "Item",
  availableForSale: true,
  description: "",
  descriptionHtml: "",
  options: [],
  price: "10",
  featuredImage: "/images/item.webp",
  images: [],
  variants: [],
  currencyCode: "USD",
  tags: [],
  updatedAt: "2024-05-01T00:00:00.000Z",
  seo: { title: "", description: "" },
  ...overrides,
});

describe("productBadge", () => {
  it("prioritises bestseller over new, ignores other tags", () => {
    expect(productBadge(product({ tags: ["bestseller", "new"] }))).toBe(
      "Bestseller"
    );
    expect(productBadge(product({ tags: ["new"] }))).toBe("New");
    expect(productBadge(product({ tags: ["staff-pick"] }))).toBeUndefined();
    expect(productBadge(product())).toBeUndefined();
  });
});

describe("discountPercent / productCompareAtAmount", () => {
  it("computes whole-percent savings only for real sale prices", () => {
    expect(discountPercent("10", "15")).toBe(33);
    expect(discountPercent("10", "10")).toBeUndefined();
    expect(discountPercent("10", undefined)).toBeUndefined();
    expect(discountPercent("10", "5")).toBeUndefined();
  });

  it("prefers the product field, falls back to sale variants", () => {
    expect(productCompareAtAmount(product({ compareAtPrice: "20" }))).toBe(
      "20"
    );
    expect(
      productCompareAtAmount(
        product({
          variants: [
            {
              id: "v",
              title: "",
              availableForSale: true,
              selectedOptions: [],
              price: { amount: "10", currencyCode: "USD" },
              compareAtPrice: { amount: "15", currencyCode: "USD" },
            },
          ],
        })
      )
    ).toBe("15");
    expect(productCompareAtAmount(product())).toBeUndefined();
  });
});

describe("freeShippingProgress", () => {
  it("reports remaining amount and percent below the threshold", () => {
    const progress = freeShippingProgress("20.00");
    expect(progress.qualified).toBe(false);
    expect(progress.remaining).toBe(FREE_SHIPPING_THRESHOLD - 20);
    expect(progress.percent).toBeCloseTo(
      (20 / FREE_SHIPPING_THRESHOLD) * 100,
      5
    );
  });

  it("nets out the promo discount before qualifying", () => {
    expect(freeShippingProgress("80.00", "10.00").qualified).toBe(false);
    expect(freeShippingProgress("80.00", "4.00").qualified).toBe(true);
    expect(freeShippingProgress("80.00").qualified).toBe(true);
  });
});

describe("rankRelatedProducts", () => {
  it("ranks shared tags first, then shared collections, capped at the limit", () => {
    const current = product({
      handle: "current",
      title: "Acme Hoodie",
      tags: ["bestseller"],
    });
    const catalog = [
      product({ handle: "other-hoodie", title: "Other Hoodie", salesRank: 9 }),
      product({
        handle: "tagged-cap",
        title: "Cap",
        tags: ["bestseller"],
        salesRank: 8,
      }),
      product({ handle: "plain", title: "Plain Mug" }),
      current,
    ];
    const related = rankRelatedProducts(current, catalog, 2);
    expect(related).toHaveLength(2);
    expect(related[0]?.handle).toBe("tagged-cap");
    expect(related.map((p) => p.handle)).not.toContain("current");
  });

  it("uses salesRank to break ties among demo products", () => {
    const all = getAllProducts();
    const detailed = all.find((p) => p.handle === "Acme-Baby-Cap")!;
    const related = rankRelatedProducts(detailed, all);
    expect(related.length).toBeLessThanOrEqual(10);
    expect(related[0]?.tags).toContain("bestseller");
  });
});
