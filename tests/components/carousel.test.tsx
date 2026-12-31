import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { Carousel } from "@/components/carousel";

// Mock the data layer (components no longer read fixtures directly)
vi.mock("@/lib/data", () => ({
  getCarouselProducts: async () => [
    {
      id: "1",
      handle: "product-1",
      title: "Product 1",
      price: "19.99",
      currencyCode: "USD",
      featuredImage: "/images/product1.jpg",
    },
    {
      id: "2",
      handle: "product-2",
      title: "Product 2",
      price: "29.99",
      currencyCode: "USD",
      featuredImage: "/images/product2.jpg",
    },
  ],
}));

type MockLabel = {
  title: string;
  amount: string;
  currencyCode: string;
};

// Mock GridTileImage component
vi.mock("@/components/grid/grid-tile-image.tsx", () => ({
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
      alt={alt}
      data-testid="grid-tile-image"
      data-label={JSON.stringify(label)}
      src={src}
    />
  ),
}));

describe("Carousel Component", () => {
  it("renders the products triplicated for a seamless marquee", async () => {
    render(await Carousel());

    expect(screen.getAllByAltText("Product 1")).toHaveLength(3);
    expect(screen.getAllByAltText("Product 2")).toHaveLength(3);
    expect(screen.getAllByTestId("grid-tile-image")).toHaveLength(6);
    expect(screen.getAllByTestId("grid-tile-image")[0]).toHaveAttribute(
      "data-label",
      JSON.stringify({
        title: "Product 1",
        amount: "19.99",
        currencyCode: "USD",
      })
    );
  });

  it("renders links to the correct product pages", async () => {
    render(await Carousel());

    // Clones are aria-hidden, so only the first copy is exposed to a11y.
    expect(screen.getByRole("link", { name: /Product 1/i })).toHaveAttribute(
      "href",
      "/product/product-1"
    );
    expect(screen.getByRole("link", { name: /Product 2/i })).toHaveAttribute(
      "href",
      "/product/product-2"
    );
  });

  it("hides clone slides from assistive tech and keyboard focus", async () => {
    render(await Carousel());

    const links = document.querySelectorAll("a");
    expect(links).toHaveLength(6);
    expect(links[0]).not.toHaveAttribute("tabindex");
    expect(links[2]).toHaveAttribute("tabindex", "-1");
    expect(links[4]).toHaveAttribute("tabindex", "-1");
    expect(links[2]?.closest("li")).toHaveAttribute("aria-hidden", "true");
    expect(links[0]?.closest("li")).not.toHaveAttribute("aria-hidden");
  });

  it("applies the correct styles to the carousel container", async () => {
    render(await Carousel());

    const carouselContainer = screen.getByRole("list");
    expect(carouselContainer).toHaveClass(
      "flex animate-carousel gap-4",
      "motion-reduce:animate-none"
    );
  });

  it("renders the correct number of product slides", async () => {
    render(await Carousel());

    const productItems = screen.getAllByRole("listitem", { hidden: true });
    expect(productItems).toHaveLength(6);
  });
});
