import { describe, it, expect } from "vitest";
import { deriveFacetValues, parseProductFilters } from "@/lib/facets";
import { getAllProducts } from "@/lib/demo-data";
import type { Product } from "@/lib/types";

const product = (overrides: Partial<Product> = {}): Product => ({
  id: "1",
  handle: "tee",
  title: "Tee",
  availableForSale: true,
  description: "",
  descriptionHtml: "",
  options: [],
  price: "10",
  featuredImage: "/images/tee.webp",
  images: [],
  variants: [
    {
      id: "v1",
      title: "",
      availableForSale: true,
      selectedOptions: [
        { name: "Color", value: "Black" },
        { name: "Size", value: "L" },
      ],
      price: { amount: "10", currencyCode: "USD" },
    },
    {
      id: "v2",
      title: "",
      availableForSale: true,
      selectedOptions: [
        { name: "color", value: "White" },
        { name: "size", value: "M" },
      ],
      price: { amount: "10", currencyCode: "USD" },
    },
  ],
  currencyCode: "USD",
  tags: [],
  updatedAt: "2024-05-01T00:00:00.000Z",
  seo: { title: "", description: "" },
  ...overrides,
});

describe("parseProductFilters", () => {
  it("defaults to page 1 with no filters", () => {
    expect(parseProductFilters({})).toEqual({ page: 1 });
  });

  it("parses repeated and comma-separated list params", () => {
    expect(
      parseProductFilters({ size: ["M", "L"], color: "Black,White" })
    ).toMatchObject({ sizes: ["M", "L"], colors: ["Black", "White"] });
  });

  it("parses price bounds, flags and page", () => {
    expect(
      parseProductFilters({
        minPrice: "5.50",
        maxPrice: "40",
        inStock: "1",
        onSale: "true",
        page: "3",
      })
    ).toEqual({
      minPrice: 5.5,
      maxPrice: 40,
      inStockOnly: true,
      onSaleOnly: true,
      page: 3,
    });
  });

  it("ignores invalid numbers and non-positive pages", () => {
    expect(
      parseProductFilters({ minPrice: "abc", maxPrice: "-5", page: "0" })
    ).toEqual({ page: 1 });
    expect(parseProductFilters({ page: "-2" }).page).toBe(1);
  });
});

describe("deriveFacetValues", () => {
  it("collects distinct sizes/colors case-insensitively, first-seen order", () => {
    const { sizes, colors } = deriveFacetValues([
      product(),
      product({
        handle: "hoodie",
        variants: [
          {
            id: "v3",
            title: "",
            availableForSale: true,
            selectedOptions: [
              { name: "SIZE", value: "L" },
              { name: "colour", value: "Black" },
            ],
            price: { amount: "10", currencyCode: "USD" },
          },
        ],
      }),
    ]);
    expect(sizes).toEqual(["L", "M"]);
    expect(colors).toEqual(["Black", "White"]);
  });

  it("finds facets in the demo catalog (detailed product variants)", () => {
    const { sizes, colors } = deriveFacetValues(getAllProducts());
    expect(sizes).toContain("L");
    expect(colors).toContain("Black");
  });
});
