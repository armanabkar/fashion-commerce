import type { Product } from "./types";

/**
 * URL facet state for /search and collection pages.
 *
 * Params: `size`/`color` (repeatable or comma-separated), `minPrice`,
 * `maxPrice`, `inStock=1`, `onSale=1`, `page` (1-based). Kept framework-
 * free so pages (server) and any future callers share one parser.
 */

export type ParsedProductFilters = {
  sizes?: string[];
  colors?: string[];
  minPrice?: number;
  maxPrice?: number;
  inStockOnly?: boolean;
  onSaleOnly?: boolean;
  page: number;
};

type RawParams = Record<string, string | string[] | undefined>;

const listParam = (value: string | string[] | undefined): string[] => {
  if (!value) return [];
  const values = Array.isArray(value) ? value : [value];
  return values
    .flatMap((entry) => entry.split(","))
    .map((entry) => entry.trim())
    .filter(Boolean);
};

const numberParam = (
  value: string | string[] | undefined
): number | undefined => {
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw) return undefined;
  const parsed = Number.parseFloat(raw);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined;
};

export const parseProductFilters = (
  params: RawParams
): ParsedProductFilters => {
  const sizes = listParam(params.size);
  const colors = listParam(params.color);
  const pageRaw = Number.parseInt(
    String(Array.isArray(params.page) ? params.page[0] : (params.page ?? "")),
    10
  );

  return {
    ...(sizes.length ? { sizes } : {}),
    ...(colors.length ? { colors } : {}),
    ...(() => {
      const minPrice = numberParam(params.minPrice);
      return minPrice !== undefined ? { minPrice } : {};
    })(),
    ...(() => {
      const maxPrice = numberParam(params.maxPrice);
      return maxPrice !== undefined ? { maxPrice } : {};
    })(),
    ...(params.inStock === "1" || params.inStock === "true"
      ? { inStockOnly: true }
      : {}),
    ...(params.onSale === "1" || params.onSale === "true"
      ? { onSaleOnly: true }
      : {}),
    page: Number.isInteger(pageRaw) && pageRaw > 0 ? pageRaw : 1,
  };
};

/** Distinct Size/Color facet values present in a catalog, in first-seen order. */
export const deriveFacetValues = (
  products: Product[]
): { sizes: string[]; colors: string[] } => {
  const sizes: string[] = [];
  const colors: string[] = [];
  for (const product of products) {
    for (const variant of product.variants ?? []) {
      for (const option of variant.selectedOptions ?? []) {
        const name = option.name.toLowerCase();
        if (name === "size" && !sizes.includes(option.value)) {
          sizes.push(option.value);
        } else if (
          (name === "color" || name === "colour") &&
          !colors.includes(option.value)
        ) {
          colors.push(option.value);
        }
      }
    }
  }
  return { sizes, colors };
};
