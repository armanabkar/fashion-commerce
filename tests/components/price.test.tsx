import React from "react";
import { render } from "@testing-library/react";
import Price from "@/components/price";
import { describe, expect, it } from "vitest";

describe("Price component", () => {
  it("renders with default props", () => {
    const { getByText } = render(<Price amount="10.99" currencyCode={"USD"} />);
    expect(getByText("$10.99")).toBeInTheDocument();
    expect(getByText("USD")).toBeInTheDocument();
  });

  it("renders with custom amount prop", () => {
    const { getByText } = render(<Price amount="5.99" currencyCode={"USD"} />);
    expect(getByText("$5.99")).toBeInTheDocument();
  });

  it("renders with custom className prop", () => {
    const { getByText } = render(
      <Price amount="10.99" className="custom-class" currencyCode={"USD"} />
    );
    expect(getByText("$10.99")).toHaveClass("custom-class");
  });

  it("renders with custom currencyCode prop", () => {
    const { getByText } = render(<Price amount="10.99" currencyCode="EUR" />);
    expect(getByText("€10.99")).toBeInTheDocument();
    expect(getByText("EUR")).toBeInTheDocument();
  });

  it("renders with custom currencyCodeClassName prop", () => {
    const { getByText } = render(
      <Price
        amount="10.99"
        currencyCodeClassName="custom-currency-class"
        currencyCode={"USD"}
      />
    );
    expect(getByText("USD")).toHaveClass("custom-currency-class");
  });

  it("passes additional props to the underlying span element", () => {
    const { getByText } = render(
      <Price amount="10.99" id="price-label" currencyCode={"USD"} />
    );
    expect(getByText("$10.99")).toBeInTheDocument();
    expect(getByText("$10.99")).toHaveAttribute("id", "price-label");
    expect(getByText("$10.99").tagName).toBe("SPAN");
  });

  it("can be placed inside a paragraph without nested <p> elements", () => {
    const { container } = render(
      <p data-testid="parent">
        <Price amount="10.99" currencyCode="USD" />
      </p>
    );
    expect(container.querySelectorAll("p p")).toHaveLength(0);
  });

  it("renders a non-numeric amount as-is instead of $NaN", () => {
    const { getByText } = render(<Price amount="N/A" currencyCode={"USD"} />);
    expect(getByText(/N\/A/)).toBeInTheDocument();
  });

  it("strikes through a higher compare-at amount (sale pricing)", () => {
    const { container, getByText } = render(
      <Price amount="10.00" compareAtAmount="15.00" currencyCode="USD" />
    );
    expect(getByText("$10.00")).toBeInTheDocument();
    const struck = container.querySelector("s");
    expect(struck).toHaveTextContent("$15.00");
  });

  it("ignores a compare-at amount that is not a real discount", () => {
    const { container } = render(
      <Price amount="10.00" compareAtAmount="9.00" currencyCode="USD" />
    );
    expect(container.querySelector("s")).toBeNull();
  });

  it("falls back to the raw amount for an invalid currency code", () => {
    const { getByText } = render(
      <Price amount="10.99" currencyCode="INVALID" />
    );
    expect(getByText("10.99")).toBeInTheDocument();
    expect(getByText("INVALID")).toBeInTheDocument();
  });
});
