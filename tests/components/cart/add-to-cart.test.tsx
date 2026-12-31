import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { AddToCart } from "@/components/cart/add-to-cart";
import type { ProductVariant } from "@/lib/types";

const search = vi.hoisted(() => ({ params: new URLSearchParams() }));

vi.mock("next/navigation", () => ({
  useSearchParams: () => search.params,
}));

vi.mock("@/components/cart/actions", () => ({
  addItem: vi.fn(async () => null),
}));

const variants: ProductVariant[] = [
  {
    id: "v1",
    title: "",
    availableForSale: true,
    selectedOptions: [
      { name: "color", value: "Black" },
      { name: "size", value: "L" },
    ],
    price: { amount: "10", currencyCode: "USD" },
  },
  {
    id: "v2",
    title: "",
    availableForSale: true,
    selectedOptions: [
      { name: "color", value: "White" },
      { name: "size", value: "XL" },
    ],
    price: { amount: "10", currencyCode: "USD" },
  },
];

describe("AddToCart", () => {
  beforeEach(() => {
    search.params = new URLSearchParams();
  });

  it("shows Out Of Stock when the product is unavailable", () => {
    render(
      <AddToCart
        variants={variants}
        availableForSale={false}
        productHandle="Acme-Baby-Cap"
      />
    );

    const button = screen.getByRole("button", { name: "Out of stock" });
    expect(button).toBeDisabled();
    expect(button).toHaveTextContent("Out Of Stock");
  });

  it("asks for an option when multiple variants exist and none is selected", () => {
    render(
      <AddToCart
        variants={variants}
        availableForSale
        productHandle="Acme-Baby-Cap"
      />
    );

    const button = screen.getByRole("button", {
      name: "Please select an option",
    });
    expect(button).toBeDisabled();
    expect(button).toHaveTextContent("Add To Cart");
  });

  it("enables the button when the selected options match a variant", () => {
    search.params = new URLSearchParams({ color: "Black", size: "L" });

    render(
      <AddToCart
        variants={variants}
        availableForSale
        productHandle="Acme-Baby-Cap"
      />
    );

    const button = screen.getByRole("button", { name: "Add to cart" });
    expect(button).toBeEnabled();
    expect(button).toHaveAttribute("type", "submit");
  });

  it("keeps the button disabled when options match no variant", () => {
    search.params = new URLSearchParams({ color: "Pink", size: "L" });

    render(
      <AddToCart
        variants={variants}
        availableForSale
        productHandle="Acme-Baby-Cap"
      />
    );

    expect(
      screen.getByRole("button", { name: "Please select an option" })
    ).toBeDisabled();
  });

  it("steps quantity up to the selected variant's stock cap", () => {
    search.params = new URLSearchParams({ color: "Black", size: "L" });
    const stocked = [{ ...variants[0]!, quantityAvailable: 2 }, variants[1]!];
    render(
      <AddToCart
        variants={stocked}
        availableForSale
        productHandle="Acme-Baby-Cap"
      />
    );
    const input = screen.getByLabelText("Quantity");
    expect(input).toHaveValue(1);
    fireEvent.click(screen.getByRole("button", { name: "Increase quantity" }));
    expect(input).toHaveValue(2);
    // At the stock cap the increase button disables.
    expect(
      screen.getByRole("button", { name: "Increase quantity" })
    ).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Decrease quantity" }));
    expect(input).toHaveValue(1);
  });

  it("treats a zero-stock selected variant as out of stock", () => {
    search.params = new URLSearchParams({ color: "Black", size: "L" });
    const soldOut = [{ ...variants[0]!, quantityAvailable: 0 }, variants[1]!];
    render(
      <AddToCart
        variants={soldOut}
        availableForSale
        productHandle="Acme-Baby-Cap"
      />
    );
    expect(screen.getByRole("button", { name: "Out of stock" })).toBeDisabled();
    expect(screen.queryByLabelText("Quantity")).toBeNull();
  });

  it("auto-selects a single variant without query params", () => {
    render(
      <AddToCart
        variants={[variants[0]!]}
        availableForSale
        productHandle="Acme-Baby-Cap"
      />
    );

    expect(screen.getByRole("button", { name: "Add to cart" })).toBeEnabled();
  });
});
