import { describe, it, expect, vi } from "vitest";
import { filterAndSortProducts, paginateProducts } from "@/lib/data/repository";
import { demoRepository } from "@/lib/data/demo-repository";
import { normalizeProduct } from "@/lib/data/http-repository";
import { getAllProducts } from "@/lib/demo-data";

describe("filterAndSortProducts facets", () => {
  it("filters by size and color variant options", () => {
    const bySize = filterAndSortProducts(getAllProducts(), { sizes: ["L"] });
    expect(
      bySize.every((p) =>
        p.variants.some((v) =>
          v.selectedOptions.some(
            (o) => o.name.toLowerCase() === "size" && o.value === "L"
          )
        )
      )
    ).toBe(true);
    expect(bySize.length).toBeGreaterThan(0);

    const byColor = filterAndSortProducts(getAllProducts(), {
      colors: ["white"],
    });
    expect(byColor.map((p) => p.handle)).toEqual(["Acme-Baby-Cap"]);
  });

  it("filters by price range", () => {
    const result = filterAndSortProducts(getAllProducts(), {
      minPrice: 15,
      maxPrice: 20,
    });
    expect(result.length).toBeGreaterThan(0);
    expect(
      result.every((p) => {
        const price = Number.parseFloat(p.price);
        return price >= 15 && price <= 20;
      })
    ).toBe(true);
  });

  it("filters in-stock and on-sale only", () => {
    const inStock = filterAndSortProducts(getAllProducts(), {
      inStockOnly: true,
    });
    expect(
      inStock.every(
        (p) =>
          p.availableForSale &&
          (p.variants.length === 0 ||
            p.variants.some(
              (v) => v.availableForSale && (v.quantityAvailable ?? 1) > 0
            ))
      )
    ).toBe(true);

    const onSale = filterAndSortProducts(getAllProducts(), {
      onSaleOnly: true,
    });
    expect(onSale.length).toBeGreaterThan(0);
    expect(onSale.map((p) => p.handle)).toContain("Acme-Drawstring-TShirt");
    expect(onSale.map((p) => p.handle)).not.toContain("Acme-Mug");
  });

  it("sorts BEST_SELLING by salesRank (unranked last)", () => {
    const result = filterAndSortProducts(getAllProducts(), {
      sortKey: "BEST_SELLING",
    });
    expect(result[0]?.salesRank).toBe(1);
    const ranks = result.map((p) => p.salesRank ?? Number.POSITIVE_INFINITY);
    expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
  });
});

describe("paginateProducts", () => {
  it("slices pages and reports totals/hasMore", () => {
    const all = getAllProducts();
    const page = paginateProducts(all, { limit: 3, offset: 3 });
    expect(page.products).toHaveLength(3);
    expect(page.total).toBe(all.length);
    expect(page.offset).toBe(3);
    expect(page.hasMore).toBe(page.offset + 3 < all.length);
    const last = paginateProducts(all, { limit: 3, offset: all.length });
    expect(last.products).toEqual([]);
    expect(last.hasMore).toBe(false);
  });
});

describe("demo repository extensions", () => {
  it("fetchProductsPage paginates with facet filters applied", async () => {
    const page = await demoRepository.fetchProductsPage({
      onSaleOnly: true,
      limit: 1,
      offset: 0,
    });
    expect(page.products).toHaveLength(1);
    expect(page.total).toBeGreaterThan(1);
    expect(page.hasMore).toBe(true);
  });

  it("getTaxRate defaults to 0.2 and honours TAX_RATE overrides", async () => {
    await expect(demoRepository.getTaxRate()).resolves.toBe(0.2);
    vi.stubEnv("TAX_RATE", "0.07");
    await expect(demoRepository.getTaxRate()).resolves.toBe(0.07);
    vi.stubEnv("TAX_RATE", "bogus");
    await expect(demoRepository.getTaxRate()).resolves.toBe(0.2);
  });

  it("validatePromoCode is case-insensitive and rejects unknown codes", async () => {
    await expect(
      demoRepository.validatePromoCode("welcome10")
    ).resolves.toMatchObject({
      code: "WELCOME10",
      percent: 10,
    });
    await expect(
      demoRepository.validatePromoCode("FASHION20")
    ).resolves.toMatchObject({
      percent: 20,
    });
    await expect(
      demoRepository.validatePromoCode("NOPE")
    ).resolves.toBeUndefined();
  });

  it("subscribeNewsletter accepts in demo mode", async () => {
    await expect(
      demoRepository.subscribeNewsletter("shopper@example.com")
    ).resolves.toBe(true);
  });
});

describe("http normalizeProduct extensions", () => {
  it("carries stock, compare-at price, salesRank and details through", () => {
    const product = normalizeProduct({
      handle: "tee",
      title: "Tee",
      price: "10",
      salesRank: 4,
      tags: ["new"],
      details: { fabric: "Cotton", care: "Wash cold" },
      sizeGuide: {
        unit: "cm",
        columns: ["Chest"],
        rows: [{ size: "M", Chest: "102" }],
      },
      variants: [
        {
          id: "v1",
          availableForSale: true,
          price: { amount: "10", currencyCode: "USD" },
          compareAtPrice: { amount: "15", currencyCode: "USD" },
          quantityAvailable: 3,
          selectedOptions: [{ name: "Size", value: "M" }],
        },
      ],
    });
    expect(product?.salesRank).toBe(4);
    expect(product?.compareAtPrice).toBe("15");
    expect(product?.variants[0]?.quantityAvailable).toBe(3);
    expect(product?.variants[0]?.compareAtPrice?.amount).toBe("15");
    expect(product?.details?.fabric).toBe("Cotton");
    expect(product?.sizeGuide?.rows[0]?.Chest).toBe("102");
  });
});
