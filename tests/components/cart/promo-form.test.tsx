import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import PromoForm from "@/components/cart/promo-form";
import { applyPromoCode, removePromoCode } from "@/components/cart/actions";

vi.mock("@/components/cart/actions", () => ({
  applyPromoCode: vi.fn(async () => null),
  removePromoCode: vi.fn(async () => null),
}));

const mockedApply = vi.mocked(applyPromoCode);
const mockedRemove = vi.mocked(removePromoCode);

describe("PromoForm", () => {
  beforeEach(() => {
    mockedApply.mockClear();
    mockedRemove.mockClear();
    mockedApply.mockResolvedValue(null);
    mockedRemove.mockResolvedValue(null);
  });

  it("shows the applied state and removes the code", async () => {
    render(<PromoForm promoCode="WELCOME10" />);
    expect(screen.getByText(/WELCOME10/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Remove" }));
    await waitFor(() => expect(mockedRemove).toHaveBeenCalled());
  });

  it("applies a typed code through the server action", async () => {
    render(<PromoForm />);
    fireEvent.change(screen.getByPlaceholderText(/Promo code/), {
      target: { value: "welcome10" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));
    await waitFor(() =>
      expect(mockedApply).toHaveBeenCalledWith(null, "welcome10")
    );
  });

  it("surfaces validation errors from the server action", async () => {
    mockedApply.mockResolvedValue("That promo code is not valid.");
    render(<PromoForm />);
    fireEvent.change(screen.getByPlaceholderText(/Promo code/), {
      target: { value: "NOPE" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));
    expect(
      await screen.findByText("That promo code is not valid.")
    ).toBeInTheDocument();
  });
});
