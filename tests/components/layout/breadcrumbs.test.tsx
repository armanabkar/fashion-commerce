import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import Breadcrumbs from "@/components/layout/breadcrumbs";

describe("Breadcrumbs", () => {
  it("renders linked ancestors and marks the last item current", () => {
    render(
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Shop", href: "/search" },
          { label: "Acme Hoodie" },
        ]}
      />
    );
    expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute(
      "href",
      "/"
    );
    expect(screen.getByRole("link", { name: "Shop" })).toHaveAttribute(
      "href",
      "/search"
    );
    const current = screen.getByText("Acme Hoodie");
    expect(current).toHaveAttribute("aria-current", "page");
    expect(
      screen.getByRole("navigation", { name: "Breadcrumb" })
    ).toBeInTheDocument();
  });

  it("does not link the final item even when it has an href", () => {
    render(<Breadcrumbs items={[{ label: "Wishlist", href: "/wishlist" }]} />);
    expect(screen.queryByRole("link")).toBeNull();
  });
});
