import { render, screen, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import RecentlyViewed from "@/components/recently-viewed";
import type { Product } from "@/lib/types";

vi.mock("@/components/grid/grid-tile-image", () => ({
  GridTileImage: ({ alt, src }: { alt: string; src: string }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt={alt} src={src} />
  ),
}));
vi.mock("@/components/wishlist/actions", () => ({
  toggleWishlist: vi.fn(async () => false),
}));

const product = (handle: string, title: string): Product => ({
  id: handle,
  handle,
  title,
  availableForSale: true,
  description: "",
  descriptionHtml: "",
  options: [],
  price: "10",
  featuredImage: `/images/${handle}.webp`,
  images: [],
  variants: [],
  currencyCode: "USD",
  tags: [],
  updatedAt: "2024-05-01T00:00:00.000Z",
  seo: { title: "", description: "" },
});

const products = [
  product("a", "Product A"),
  product("b", "Product B"),
  product("c", "Product C"),
];

describe("RecentlyViewed", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("renders nothing without history", () => {
    const { container } = render(<RecentlyViewed products={products} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("renders viewed products in view order, skipping unknown handles", async () => {
    window.localStorage.setItem(
      "recently-viewed",
      JSON.stringify(["b", "missing", "a"])
    );
    render(<RecentlyViewed products={products} />);
    const images = await screen.findAllByAltText(/Product/);
    expect(images.map((img) => img.getAttribute("alt"))).toEqual([
      "Product B",
      "Product A",
    ]);
  });

  it("records the current product and excludes it from its own rail", async () => {
    window.localStorage.setItem("recently-viewed", JSON.stringify(["a"]));
    render(<RecentlyViewed products={products} recordHandle="c" />);
    await waitFor(() => {
      expect(
        JSON.parse(window.localStorage.getItem("recently-viewed") ?? "[]")
      ).toEqual(["c", "a"]);
    });
    expect(await screen.findByAltText("Product A")).toBeInTheDocument();
    expect(screen.queryByAltText("Product C")).toBeNull();
  });
});
