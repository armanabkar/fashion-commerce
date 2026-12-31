import clsx from "clsx";
import type { ComponentProps } from "react";

/**
 * A component that formats and displays a monetary amount with its currency code.
 *
 * Renders a <span> (not a <p>) so it is safe to place inside any parent,
 * including paragraphs and buttons, without causing invalid HTML nesting.
 * Extra props (e.g. `id`, `aria-label`) are forwarded to the span element.
 */
const formatMoney = (value: string, currencyCode: string): string => {
  const parsed = Number.parseFloat(value);
  if (Number.isNaN(parsed)) return value;
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: currencyCode,
      currencyDisplay: "narrowSymbol",
    }).format(parsed);
  } catch {
    return value;
  }
};

const Price = ({
  amount,
  className,
  currencyCode = "USD",
  currencyCodeClassName,
  compareAtAmount,
  ...rest
}: {
  amount: string;
  className?: string;
  currencyCode?: string;
  currencyCodeClassName?: string;
  /** When higher than `amount`, rendered struck-through before it (sale). */
  compareAtAmount?: string;
} & ComponentProps<"span">) => {
  const parsedAmount = Number.parseFloat(amount);
  let formattedAmount = amount;

  if (!Number.isNaN(parsedAmount)) {
    try {
      formattedAmount = new Intl.NumberFormat(undefined, {
        style: "currency",
        currency: currencyCode,
        currencyDisplay: "narrowSymbol",
      }).format(parsedAmount);
    } catch {
      // Invalid/unsupported currency codes throw RangeError in Intl;
      // fall back to the raw amount instead of crashing the whole view.
      formattedAmount = amount;
    }
  }

  const compareAt =
    compareAtAmount &&
    Number.parseFloat(compareAtAmount) > parsedAmount &&
    !Number.isNaN(parsedAmount)
      ? compareAtAmount
      : undefined;

  return (
    <span suppressHydrationWarning className={className} {...rest}>
      {compareAt ? (
        <s className="mr-1.5 font-normal opacity-60">
          {formatMoney(compareAt, currencyCode)}
        </s>
      ) : null}
      {formattedAmount}
      <span className={clsx("ml-1 inline", currencyCodeClassName)}>
        {currencyCode}
      </span>
    </span>
  );
};

export default Price;
