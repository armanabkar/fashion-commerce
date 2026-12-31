"use client";

import clsx from "clsx";
import {
  Combination,
  ProductOption,
  ProductVariant,
  SizeGuide as SizeGuideData,
} from "@/lib/types";
import { DEFAULT_SIZE_GUIDE } from "@/lib/constants";
import { createUrl } from "@/lib/utils";
import { SizeGuide } from "./size-guide";
import { Fragment } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export function VariantSelector({
  options,
  variants,
  sizeGuide,
}: {
  options: ProductOption[];
  variants: ProductVariant[];
  sizeGuide?: SizeGuideData;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const optionsWithOnlyOneValue = options.filter(
    (option) => option.values.length === 1
  );

  if (
    options.length === 0 ||
    optionsWithOnlyOneValue.length === options.length
  ) {
    return null;
  }

  const variantCombinations: Combination[] = variants.map((variant) => ({
    id: variant.id,
    // Sold out = not for sale, or tracked stock at zero.
    availableForSale:
      variant.availableForSale &&
      (variant.quantityAvailable === undefined ||
        variant.quantityAvailable > 0),
    ...variant.selectedOptions.reduce(
      (accumulator, option) => ({
        ...accumulator,
        [option.name.toLowerCase()]: option.value,
      }),
      {}
    ),
  }));

  const optionNames = new Set(
    options.map((option) => option.name.toLowerCase())
  );

  /** A value is purchasable when some in-stock combination matches the
   *  current selection for every known option, with this value applied.
   *  Unrelated query params (?q=, ?image=, tracking, ...) are ignored. */
  const isValueAvailable = (candidateParams: URLSearchParams) =>
    variantCombinations.some((combination) => {
      if (!combination.availableForSale) return false;
      return [...candidateParams.entries()].every(
        ([key, value]) => !optionNames.has(key) || combination[key] === value
      );
    });

  return options.map((option) => {
    const optionNameLowerCase = option.name.toLowerCase();
    const optionValues = option.values.map((value) => {
      const optionSearchParams = new URLSearchParams(searchParams.toString());
      optionSearchParams.set(optionNameLowerCase, value);
      const optionUrl = createUrl(pathname, optionSearchParams);

      const isAvailableForSale = isValueAvailable(optionSearchParams);
      const isActive = searchParams.get(optionNameLowerCase) === value;

      return (
        <button
          key={value}
          type="button"
          aria-disabled={!isAvailableForSale}
          disabled={!isAvailableForSale}
          onClick={() => {
            router.replace(optionUrl, { scroll: false });
          }}
          title={`${option.name} ${value}${
            !isAvailableForSale ? " (Out of Stock)" : ""
          }`}
          className={clsx(
            "flex min-w-[48px] items-center justify-center rounded-full border bg-neutral-100 px-3 py-1.5 text-sm font-medium text-neutral-900 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-100",
            {
              "cursor-default ring-2 ring-blue-600": isActive,
              "ring-1 ring-transparent transition duration-300 ease-in-out hover:scale-110 hover:ring-blue-600 ":
                !isActive && isAvailableForSale,
              "relative z-10 cursor-not-allowed overflow-hidden bg-neutral-100 text-neutral-400 ring-1 ring-neutral-300 before:absolute before:inset-x-0 before:-z-10 before:h-px before:-rotate-45 before:bg-neutral-300 before:transition-transform dark:bg-neutral-900 dark:text-neutral-500 dark:ring-neutral-700 before:dark:bg-neutral-700":
                !isAvailableForSale,
            }
          )}
        >
          {value}
        </button>
      );
    });

    return (
      <Fragment key={option.id}>
        <dl className="mb-6">
          <dt className="mb-3 text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
            {option.name}
          </dt>
          <dd className="flex flex-wrap gap-3">{optionValues}</dd>
        </dl>
        {optionNameLowerCase === "size" ? (
          <div className="-mt-4 mb-6">
            <SizeGuide guide={sizeGuide ?? DEFAULT_SIZE_GUIDE} />
          </div>
        ) : null}
      </Fragment>
    );
  });
}
