import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import ProductGridItems from "@/components/product/product-grid-items";
import type { Product } from "@/lib/types";

type MockLabel = {
  title: string;
  amount: string;
  currencyCode: string;
};

vi.mock("@/components/grid/grid-tile-image", () => ({
  GridTileImage: ({
    alt,
    label,
    src,
  }: {
    alt: string;
    label: MockLabel;
    src: string;
  }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      data-testid="grid-tile-image"
      alt={alt}
      src={src}
      aria-label={label.title}
    />
  ),
}));

const mockProducts: Product[] = [
  {
    id: "1",
    title: "Product 1",
    handle: "product-1",
    price: "100",
    currencyCode: "USD",
    featuredImage: "/images/product-1.jpg",
    availableForSale: true,
    description: "",
    descriptionHtml: "",
    images: [],
    options: [],
    variants: [],
    tags: [],
    updatedAt: "",
    seo: { title: "", description: "" },
  },
  {
    id: "2",
    title: "Product 2",
    handle: "product-2",
    price: "200",
    currencyCode: "USD",
    featuredImage: "/images/product-2.jpg",
    availableForSale: true,
    description: "",
    descriptionHtml: "",
    images: [],
    options: [],
    variants: [],
    tags: [],
    updatedAt: "",
    seo: { title: "", description: "" },
  },
];

describe("ProductGridItems Component", () => {
  it("renders one list item per product", () => {
    render(
      <ul>
        <ProductGridItems products={mockProducts} />
      </ul>
    );

    expect(screen.getAllByRole("listitem")).toHaveLength(mockProducts.length);
  });

  it("renders the correct product links", () => {
    render(
      <ul>
        <ProductGridItems products={mockProducts} />
      </ul>
    );

    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(mockProducts.length);

    mockProducts.forEach((product, index) => {
      expect(links[index]).toHaveAttribute(
        "href",
        `/product/${product.handle}`
      );
    });
  });

  it("renders the GridTileImage component for each product with sizes", () => {
    render(
      <ul>
        <ProductGridItems products={mockProducts} />
      </ul>
    );

    const images = screen.getAllByTestId("grid-tile-image");
    expect(images).toHaveLength(mockProducts.length);

    mockProducts.forEach((product, index) => {
      expect(images[index]).toHaveAttribute("src", product.featuredImage);
      expect(images[index]).toHaveAttribute("alt", product.title);
    });
  });

  it("renders product labels correctly", () => {
    render(
      <ul>
        <ProductGridItems products={mockProducts} />
      </ul>
    );

    mockProducts.forEach((product) => {
      expect(screen.getByLabelText(product.title)).toBeInTheDocument();
    });
  });

  it("renders nothing for an empty product list", () => {
    render(
      <ul data-testid="grid">
        <ProductGridItems products={[]} />
      </ul>
    );

    expect(screen.getByTestId("grid")).toBeEmptyDOMElement();
  });
});
