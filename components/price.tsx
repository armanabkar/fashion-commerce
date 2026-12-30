import clsx from "clsx";
import type { ComponentProps } from "react";

/**
 * A component that formats and displays a monetary amount with its currency code.
 *
 * Renders a <span> (not a <p>) so it is safe to place inside any parent,
 * including paragraphs and buttons, without causing invalid HTML nesting.
 * Extra props (e.g. `id`, `aria-label`) are forwarded to the span element.
 */
const Price = ({
  amount,
  className,
  currencyCode = "USD",
  currencyCodeClassName,
  ...rest
}: {
  amount: string;
  className?: string;
  currencyCode?: string;
  currencyCodeClassName?: string;
} & ComponentProps<"span">) => {
  const parsedAmount = Number.parseFloat(amount);
  const formattedAmount = Number.isNaN(parsedAmount)
    ? amount
    : new Intl.NumberFormat(undefined, {
        style: "currency",
        currency: currencyCode,
        currencyDisplay: "narrowSymbol",
      }).format(parsedAmount);

  return (
    <span suppressHydrationWarning className={className} {...rest}>
      {formattedAmount}
      <span className={clsx("ml-1 inline", currencyCodeClassName)}>
        {currencyCode}
      </span>
    </span>
  );
};

export default Price;
