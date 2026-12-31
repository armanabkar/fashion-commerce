"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { createUrl } from "@/lib/utils";

const headingClasses =
  "mb-2 text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400";

/**
 * Facet filters (size, color, price, availability) for search pages.
 * State lives in the URL (`?size=M&color=Black&minPrice=10&page=…`) so
 * filtered views are shareable/bookmarkable; changing any facet resets
 * pagination. Values are derived server-side from the catalog.
 */
export default function Facets({
  sizes,
  colors,
}: {
  sizes: string[];
  colors: string[];
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();

  const selectedSizes = searchParams.getAll("size");
  const selectedColors = searchParams.getAll("color");
  const hasActiveFilter =
    selectedSizes.length > 0 ||
    selectedColors.length > 0 ||
    searchParams.has("minPrice") ||
    searchParams.has("maxPrice") ||
    searchParams.has("inStock") ||
    searchParams.has("onSale");

  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") ?? "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") ?? "");

  const applyParams = (params: URLSearchParams) => {
    params.delete("page");
    router.replace(createUrl(pathname, params), { scroll: false });
  };

  const toggleListValue = (key: "size" | "color", value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    const current = params.getAll(key);
    params.delete(key);
    const next = current.includes(value)
      ? current.filter((entry) => entry !== value)
      : [...current, value];
    for (const entry of next) params.append(key, entry);
    applyParams(params);
  };

  const toggleFlag = (key: "inStock" | "onSale", checked: boolean) => {
    const params = new URLSearchParams(searchParams.toString());
    if (checked) params.set(key, "1");
    else params.delete(key);
    applyParams(params);
  };

  const clearAll = () => {
    const params = new URLSearchParams();
    const q = searchParams.get("q");
    const sort = searchParams.get("sort");
    if (q) params.set("q", q);
    if (sort) params.set("sort", sort);
    router.replace(createUrl(pathname, params), { scroll: false });
  };

  const checkboxRow = (
    label: string,
    checked: boolean,
    onChange: (checked: boolean) => void
  ) => (
    <label className="mt-2 flex cursor-pointer items-center gap-2 text-sm text-neutral-600 dark:text-neutral-400">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="h-4 w-4 rounded border-neutral-300 accent-blue-600"
      />
      {label}
    </label>
  );

  return (
    <div className="mt-8">
      <div className="flex items-center justify-between">
        <h3 className={headingClasses}>Filters</h3>
        {hasActiveFilter ? (
          <button
            type="button"
            onClick={clearAll}
            className="mb-2 text-xs font-medium text-blue-600 underline-offset-2 hover:underline"
          >
            Clear all
          </button>
        ) : null}
      </div>

      {sizes.length ? (
        <fieldset className="mb-6">
          <legend className={headingClasses}>Size</legend>
          {sizes.map((size) =>
            checkboxRow(size, selectedSizes.includes(size), () =>
              toggleListValue("size", size)
            )
          )}
        </fieldset>
      ) : null}

      {colors.length ? (
        <fieldset className="mb-6">
          <legend className={headingClasses}>Color</legend>
          {colors.map((color) =>
            checkboxRow(color, selectedColors.includes(color), () =>
              toggleListValue("color", color)
            )
          )}
        </fieldset>
      ) : null}

      <form
        className="mb-6"
        onSubmit={(event) => {
          event.preventDefault();
          const params = new URLSearchParams(searchParams.toString());
          const applyNumber = (key: string, value: string) => {
            const parsed = Number.parseFloat(value);
            if (value.trim() && Number.isFinite(parsed) && parsed >= 0) {
              params.set(key, String(parsed));
            } else {
              params.delete(key);
            }
          };
          applyNumber("minPrice", minPrice);
          applyNumber("maxPrice", maxPrice);
          applyParams(params);
        }}
      >
        <fieldset>
          <legend className={headingClasses}>Price</legend>
          <div className="flex items-center gap-2">
            <label className="sr-only" htmlFor="facet-min-price">
              Minimum price
            </label>
            <input
              id="facet-min-price"
              type="number"
              min={0}
              step="0.01"
              inputMode="decimal"
              placeholder="Min"
              value={minPrice}
              onChange={(event) => setMinPrice(event.target.value)}
              className="w-full min-w-0 rounded border border-neutral-200 bg-white px-2 py-1.5 text-sm focus:border-blue-600 focus:outline-hidden dark:border-neutral-800 dark:bg-black dark:text-neutral-100"
            />
            <span aria-hidden="true">–</span>
            <label className="sr-only" htmlFor="facet-max-price">
              Maximum price
            </label>
            <input
              id="facet-max-price"
              type="number"
              min={0}
              step="0.01"
              inputMode="decimal"
              placeholder="Max"
              value={maxPrice}
              onChange={(event) => setMaxPrice(event.target.value)}
              className="w-full min-w-0 rounded border border-neutral-200 bg-white px-2 py-1.5 text-sm focus:border-blue-600 focus:outline-hidden dark:border-neutral-800 dark:bg-black dark:text-neutral-100"
            />
            <button
              type="submit"
              className="flex-none rounded-full bg-neutral-900 px-3 py-1.5 text-xs font-medium text-white hover:opacity-90 dark:bg-white dark:text-neutral-900"
            >
              Apply
            </button>
          </div>
        </fieldset>
      </form>

      <fieldset>
        <legend className={headingClasses}>Availability</legend>
        {checkboxRow("In stock only", searchParams.has("inStock"), (checked) =>
          toggleFlag("inStock", checked)
        )}
        {checkboxRow("On sale", searchParams.has("onSale"), (checked) =>
          toggleFlag("onSale", checked)
        )}
      </fieldset>
    </div>
  );
}
