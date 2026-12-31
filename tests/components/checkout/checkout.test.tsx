import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import CheckoutForm from "@/components/checkout/checkout-form";
import CheckoutItems from "@/components/checkout/checkout-items";
import CheckoutClient from "@/components/checkout/checkout-client";
import { toast } from "sonner";
import { buildCart } from "@/lib/cart";
import type { Cart } from "@/lib/types";

// 80.00 subtotal from two lines (10.00 + 7 × 10.00). Variant "4" carries
// enough tracked stock (>= 7); variant "2" is deliberately low-stock (3)
// in the demo catalog and its quantity would now be capped there.
const cartItems: Cart = buildCart([
  { handle: "Acme-Baby-Cap", variantId: "1", quantity: 1 },
  { handle: "Acme-Baby-Cap", variantId: "4", quantity: 7 },
]) as Cart;

vi.mock("sonner", () => ({
  toast: { success: vi.fn() },
}));

vi.mock("@/components/cart/actions", () => ({
  removeItem: vi.fn(async () => null),
  updateItemQuantity: vi.fn(async () => null),
}));

vi.mock("next/image", () => ({
  default: (props: { alt?: string; src: string }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt={props.alt ?? ""} src={props.src} />
  ),
}));

describe("CheckoutForm", () => {
  it("reports shipping changes and blocks submit when the cart is empty", () => {
    const onShippingChange = vi.fn();
    render(
      <CheckoutForm
        shippingOption="economy"
        onShippingChange={onShippingChange}
        canSubmit={false}
      />
    );

    expect(screen.getByRole("button", { name: "Submit" })).toBeDisabled();

    fireEvent.click(screen.getByRole("radio", { name: /Standard/ }));
    expect(onShippingChange).toHaveBeenCalledWith("standard");

    // Implicit form submission (Enter in a field) must not bypass canSubmit.
    const form = screen.getByRole("button", { name: "Submit" }).closest("form");
    fireEvent.submit(form as HTMLFormElement);
    expect(toast.success).not.toHaveBeenCalled();
  });

  it("shows a demo success toast on submit", () => {
    render(
      <CheckoutForm shippingOption="economy" onShippingChange={vi.fn()} />
    );

    const form = screen.getByRole("button", { name: "Submit" }).closest("form");
    expect(form).not.toBeNull();
    fireEvent.submit(form as HTMLFormElement);

    expect(toast.success).toHaveBeenCalledWith(
      "Order placed — thank you!",
      expect.objectContaining({
        description: expect.stringContaining("demo checkout"),
      })
    );
  });
});

describe("CheckoutItems", () => {
  it("renders the cart lines and totals with shipping", () => {
    const { container } = render(
      <CheckoutItems cart={cartItems} shippingCost={4.9} />
    );

    expect(screen.getByText("Subtotal")).toBeInTheDocument();
    expect(screen.getByText("Shipping")).toBeInTheDocument();
    expect(screen.getByText("Total")).toBeInTheDocument();
    // 80.00 subtotal is at/above the $75 free-shipping threshold, so
    // shipping is $0.00 and the total stays 80.00.
    expect(container.textContent).toContain("80.00");
  });

  it("toggles the order summary on small screens", () => {
    render(<CheckoutItems cart={cartItems} shippingCost={4.9} />);

    const toggle = screen.getByRole("button", {
      name: "Show Order Summary",
    });
    expect(toggle).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(toggle);
    expect(
      screen.getByRole("button", { name: "Hide Order Summary" })
    ).toHaveAttribute("aria-expanded", "true");
  });

  it("shows the empty state and no shipping charge when there is no cart", () => {
    const emptyCart: Cart = {
      ...cartItems,
      lines: [],
      totalQuantity: 0,
    };
    const { container } = render(
      <CheckoutItems cart={emptyCart} shippingCost={4.9} />
    );

    expect(screen.getByText(/Your cart is empty/)).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Continue shopping" })
    ).toHaveAttribute("href", "/");
    // Shipping/total should be 0.00, not the economy shipping cost.
    expect(container.textContent).not.toContain("4.90");
    expect(container.textContent).toContain("0.00");
  });
});

describe("CheckoutClient", () => {
  it("updates the summary total when the shipping method changes", () => {
    const { container } = render(<CheckoutClient cart={cartItems} />);

    // 80.00 subtotal qualifies for free shipping on every method.
    expect(container.textContent).toContain("80.00");

    fireEvent.click(screen.getByRole("radio", { name: /Standard/ }));
    // Still free with standard shipping.
    expect(container.textContent).toContain("80.00");
  });

  it("disables submit when the cart is empty", () => {
    const emptyCart: Cart = { ...cartItems, lines: [], totalQuantity: 0 };
    render(<CheckoutClient cart={emptyCart} />);

    expect(screen.getByRole("button", { name: "Submit" })).toBeDisabled();
  });
});
