import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import Navbar from "@/components/layout/navbar";
import type { Menu } from "@/lib/types";

vi.mock("@/components/cart", () => ({
  default: () => <div data-testid="cart" />,
}));
vi.mock("@/components/cart/open-cart", () => ({
  default: () => null,
}));
vi.mock("@/components/wishlist/wishlist-link", () => ({
  default: () => <div data-testid="wishlist-link" />,
}));
vi.mock("@/components/layout/navbar/search-input", () => ({
  default: () => null,
  SearchInputSkeleton: () => null,
}));
vi.mock("@/components/layout/navbar/mobile-menu", () => ({
  default: ({ menu }: { menu: Menu[] }) => (
    <div data-testid="mobile-menu">
      {menu.map((item) => item.title).join(",")}
    </div>
  ),
}));

describe("Navbar", () => {
  it("limits the fullscreen menu to 3 items (All + first two collections)", () => {
    const { container } = render(<Navbar />);
    const desktopItems = container.querySelectorAll("nav ul li");
    expect(desktopItems).toHaveLength(3);
    expect(screen.getByRole("link", { name: "All" })).toHaveAttribute(
      "href",
      "/search"
    );
    expect(screen.getByRole("link", { name: "T-Shirts" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Pants" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Hoodies" })).toBeNull();
  });

  it("keeps the full collection list in the mobile menu", () => {
    render(<Navbar />);
    const mobile = screen.getByTestId("mobile-menu");
    expect(mobile).toHaveTextContent(/Hoodies/);
    expect(mobile).toHaveTextContent(/Jackets/);
  });
});
