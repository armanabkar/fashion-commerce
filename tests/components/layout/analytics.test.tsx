import { render } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import Analytics from "@/components/analytics";

vi.mock("next/script", () => ({
  default: ({
    src,
    id,
    children,
    ...rest
  }: {
    src?: string;
    id?: string;
    children?: string;
    [key: string]: unknown;
  }) => (
    <div
      data-testid="analytics-script"
      data-src={src ?? ""}
      data-script-id={id ?? ""}
      data-domain={(rest["data-domain"] as string) ?? ""}
    >
      {children}
    </div>
  ),
}));

describe("Analytics", () => {
  it("renders nothing when neither provider is configured", () => {
    const { container } = render(<Analytics />);
    expect(container).toBeEmptyDOMElement();
  });

  it("loads GA4 when NEXT_PUBLIC_GA_MEASUREMENT_ID is set", () => {
    vi.stubEnv("NEXT_PUBLIC_GA_MEASUREMENT_ID", "G-TEST1234");
    const { container } = render(<Analytics />);
    const scripts = container.querySelectorAll(
      '[data-testid="analytics-script"]'
    );
    expect(scripts).toHaveLength(2);
    expect(scripts[0]).toHaveAttribute(
      "data-src",
      "https://www.googletagmanager.com/gtag/js?id=G-TEST1234"
    );
    expect(scripts[1]?.textContent).toContain("G-TEST1234");
  });

  it("loads Plausible with the configured domain", () => {
    vi.stubEnv("NEXT_PUBLIC_PLAUSIBLE_DOMAIN", "shop.example.com");
    const { container } = render(<Analytics />);
    const script = container.querySelector('[data-testid="analytics-script"]');
    expect(script).toHaveAttribute(
      "data-src",
      "https://plausible.io/js/script.js"
    );
    expect(script).toHaveAttribute("data-domain", "shop.example.com");
  });

  it("ignores a malformed GA id", () => {
    vi.stubEnv("NEXT_PUBLIC_GA_MEASUREMENT_ID", "bad id with spaces");
    const { container } = render(<Analytics />);
    expect(container).toBeEmptyDOMElement();
  });
});
