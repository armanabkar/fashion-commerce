import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { WishlistButton } from "@/components/wishlist/wishlist-button";
import { toggleWishlist } from "@/components/wishlist/actions";

vi.mock("@/components/wishlist/actions", () => ({
  toggleWishlist: vi.fn(async () => true),
}));

const mockedToggle = vi.mocked(toggleWishlist);

const setWishlistCookie = (handles: string[]) => {
  document.cookie = `wishlist=${encodeURIComponent(
    JSON.stringify({ handles })
  )}; path=/`;
};

describe("WishlistButton", () => {
  beforeEach(() => {
    document.cookie = "wishlist=; max-age=0; path=/";
    mockedToggle.mockClear();
    mockedToggle.mockResolvedValue(true);
  });

  it("renders unsaved state without a cookie", async () => {
    render(<WishlistButton handle="tee" title="Cool Tee" />);
    const button = await screen.findByRole("button", {
      name: "Save Cool Tee to wishlist",
    });
    expect(button).toHaveAttribute("aria-pressed", "false");
  });

  it("renders saved state from the wishlist cookie", async () => {
    setWishlistCookie(["tee"]);
    render(<WishlistButton handle="tee" title="Cool Tee" />);
    const button = await screen.findByRole("button", {
      name: "Remove Cool Tee from wishlist",
    });
    expect(button).toHaveAttribute("aria-pressed", "true");
  });

  it("toggles optimistically and follows the server result", async () => {
    mockedToggle.mockResolvedValue(true);
    render(<WishlistButton handle="tee" title="Cool Tee" />);
    const button = await screen.findByRole("button", {
      name: "Save Cool Tee to wishlist",
    });
    fireEvent.click(button);
    expect(mockedToggle).toHaveBeenCalledWith("tee");
    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: "Remove Cool Tee from wishlist" })
      ).toBeInTheDocument()
    );
  });

  it("full variant shows a text label", async () => {
    render(<WishlistButton handle="tee" title="Cool Tee" variant="full" />);
    expect(
      await screen.findByRole("button", { name: "Save Cool Tee to wishlist" })
    ).toHaveTextContent("Add to wishlist");
  });
});
