import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { ProductPrice } from "@/components/product/product-price";
import type { Product } from "@/lib/types";

const search = vi.hoisted(() => ({ params: new URLSearchParams() }));

vi.mock("next/navigation", () => ({
  useSearchParams: () => search.params,
}));

const product: Product = {
  id: "1",
  handle: "Acme-Baby-Cap",
  title: "Acme Baby Cap",
  availableForSale: true,
  description: "",
  descriptionHtml: "",
  options: [],
  price: "10",
  compareAtPrice: "15",
  featuredImage: "/images/1-1.webp",
  images: [],
  variants: [
    {
      id: "1",
      title: "",
      availableForSale: true,
      selectedOptions: [
        { name: "color", value: "Black" },
        { name: "size", value: "L" },
      ],
      price: { amount: "12", currencyCode: "USD" },
      compareAtPrice: { amount: "15", currencyCode: "USD" },
      quantityAvailable: 3,
    },
    {
      id: "2",
      title: "",
      availableForSale: true,
      selectedOptions: [
        { name: "color", value: "White" },
        { name: "size", value: "XL" },
      ],
      price: { amount: "20", currencyCode: "USD" },
      quantityAvailable: 9,
    },
  ],
  currencyCode: "USD",
  tags: [],
  updatedAt: "2024-05-01T00:00:00.000Z",
  seo: { title: "", description: "" },
};

describe("ProductPrice", () => {
  beforeEach(() => {
    search.params = new URLSearchParams();
  });

  it("shows the selected variant price with sale savings and low stock", () => {
    search.params = new URLSearchParams({ color: "Black", size: "L" });
    render(<ProductPrice product={product} />);
    expect(screen.getByText(/12\.00/)).toBeInTheDocument();
    expect(screen.getByText(/15\.00/)).toBeInTheDocument();
    expect(screen.getByText("Save 20%")).toBeInTheDocument();
    expect(screen.getByText(/Only 3 left in stock/)).toBeInTheDocument();
  });

  it("falls back to product-level pricing before a variant is selected", () => {
    render(<ProductPrice product={product} />);
    expect(screen.getByText(/10\.00/)).toBeInTheDocument();
    expect(screen.queryByText(/Only/)).toBeNull();
  });

  it("shows the other variant price when it is selected", () => {
    search.params = new URLSearchParams({ color: "White", size: "XL" });
    render(<ProductPrice product={product} />);
    expect(screen.getByText(/20\.00/)).toBeInTheDocument();
    expect(screen.queryByText(/Only/)).toBeNull();
  });
});
