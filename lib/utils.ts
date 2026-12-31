import { ReadonlyURLSearchParams } from "next/navigation";
import { FREE_SHIPPING_THRESHOLD } from "./constants";
import { COLLECTIONS } from "./collections";
import type { Product, ProductSummary, ProductVariant } from "./types";

/**
 * `baseUrl` is the absolute origin used for metadataBase, sitemap and robots.
 *
 * Resolution order:
 * 1. `NEXT_PUBLIC_SITE_URL` — full URL; keeps its protocol (http or https).
 * 2. `NEXT_PUBLIC_VERCEL_URL` / `VERCEL_URL` — bare host, gets https://.
 * 3. Fallback `http://localhost:3000` for local development.
 *
 * Trailing slashes are always removed so callers can safely append paths.
 */
const normalizeBaseUrl = (url: string): string => {
  const trimmed = url.trim().replace(/\/+$/, "");
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
};

/**
 * Picks the first environment variable that is non-empty after trimming.
 * `NEXT_PUBLIC_SITE_URL="   "` should fall through to the Vercel fallback
 * instead of turning into the invalid origin `https://`.
 */
const firstNonEmpty = (
  ...values: Array<string | undefined>
): string | undefined => {
  for (const value of values) {
    const trimmed = value?.trim();
    if (trimmed) return trimmed;
  }
  return undefined;
};

const configuredBaseUrl = firstNonEmpty(
  process.env.NEXT_PUBLIC_SITE_URL,
  process.env.NEXT_PUBLIC_VERCEL_URL,
  process.env.VERCEL_URL
);

export const baseUrl = configuredBaseUrl
  ? normalizeBaseUrl(configuredBaseUrl)
  : "http://localhost:3000";

/**
 * Creates a URL by combining a pathname and URLSearchParams.
 *
 * @param pathname - The pathname to use for the URL
 * @param params - The URLSearchParams to use for the URL
 * @returns A URL string
 */
export const createUrl = (
  pathname: string,
  params: URLSearchParams | ReadonlyURLSearchParams
): string => {
  const paramsString = params.toString();

  if (!paramsString.length) return pathname;

  // Join with "&" when the pathname already carries a query string,
  // and don't add a separator at all if it already ends with one.
  const separator = !pathname.includes("?")
    ? "?"
    : pathname.endsWith("?") || pathname.endsWith("&")
      ? ""
      : "&";

  return `${pathname}${separator}${paramsString}`;
};

/**
 * Finds the variant whose selected options all match the given search
 * params (option names are matched lower-cased, as the variant selector
 * writes them into the URL). Products with exactly one variant resolve to
 * it without any params. Returns undefined when nothing matches yet.
 */
export const matchVariant = (
  variants: ProductVariant[],
  params: URLSearchParams | ReadonlyURLSearchParams | null | undefined
): ProductVariant | undefined => {
  if (!params) return variants.length === 1 ? variants[0] : undefined;
  const found = variants.find(
    (variant) =>
      variant.selectedOptions.length > 0 &&
      variant.selectedOptions.every(
        (option) => option.value === params.get(option.name.toLowerCase())
      )
  );
  return found ?? (variants.length === 1 ? variants[0] : undefined);
};

/** Product-level compare-at amount (explicit field, else first sale variant). */
export const productCompareAtAmount = (product: {
  compareAtPrice?: string;
  variants?: { compareAtPrice?: { amount: string } }[];
}): string | undefined =>
  product.compareAtPrice ||
  product.variants?.find((variant) => variant.compareAtPrice)?.compareAtPrice
    ?.amount;

/**
 * Merchandising badge for product tiles: tag-driven ("bestseller" wins
 * over "new"), matching how backends commonly tag featured items.
 */
export const productBadge = (product: {
  tags?: string[];
}): string | undefined => {
  const tags = product.tags ?? [];
  if (tags.includes("bestseller")) return "Bestseller";
  if (tags.includes("new")) return "New";
  return undefined;
};

/** Free-shipping progress for a net (post-discount) subtotal. */
export const freeShippingProgress = (
  subtotalAmount: string,
  discountAmount?: string
): { net: number; remaining: number; percent: number; qualified: boolean } => {
  const net =
    Number.parseFloat(subtotalAmount) -
    Number.parseFloat(discountAmount ?? "0");
  const safeNet = Number.isFinite(net) && net > 0 ? net : 0;
  return {
    net: safeNet,
    remaining: Math.max(0, FREE_SHIPPING_THRESHOLD - safeNet),
    percent: Math.min(100, (safeNet / FREE_SHIPPING_THRESHOLD) * 100),
    qualified: safeNet >= FREE_SHIPPING_THRESHOLD,
  };
};

/**
 * Ranks related products for a product page: shared tags weigh most,
 * then sharing a collection (keyword match, as in lib/collections.ts),
 * then sales rank. Excludes the product itself.
 */
export const rankRelatedProducts = (
  current: Product,
  products: Product[],
  limit = 10
): Product[] => {
  const currentTags = new Set(current.tags ?? []);
  const collectionSlugsOf = (item: Product) =>
    Object.entries(COLLECTIONS)
      .filter(([, collection]) =>
        collection.keywords.some((keyword) =>
          `${item.title} ${item.handle}`.toLowerCase().includes(keyword)
        )
      )
      .map(([slug]) => slug);
  const currentCollections = new Set(collectionSlugsOf(current));

  const score = (item: Product): number => {
    let value = 0;
    for (const tag of item.tags ?? []) {
      if (currentTags.has(tag)) value += 3;
    }
    if (collectionSlugsOf(item).some((slug) => currentCollections.has(slug))) {
      value += 2;
    }
    return value;
  };

  return products
    .filter((item) => item.handle !== current.handle)
    .map((item) => ({ item, score: score(item) }))
    .sort(
      (a, b) =>
        b.score - a.score ||
        (a.item.salesRank ?? Number.POSITIVE_INFINITY) -
          (b.item.salesRank ?? Number.POSITIVE_INFINITY)
    )
    .slice(0, limit)
    .map(({ item }) => item);
};

/** Maps a full product to the lightweight client-safe summary shape. */
export const productSummary = (product: Product): ProductSummary => {
  const compareAtAmount = productCompareAtAmount(product);
  return {
    handle: product.handle,
    title: product.title,
    price: product.price,
    currencyCode: product.currencyCode,
    featuredImage: product.featuredImage,
    ...(compareAtAmount ? { compareAtPrice: compareAtAmount } : {}),
    tags: product.tags ?? [],
  };
};

/**
 * Label props for GridTileImage, shared by every tile caller (grid,
 * carousel, homepage, related, recently viewed) so sale/badge display
 * stays consistent. Callers may spread this and add `position`.
 */
export const productTileLabel = (product: {
  title: string;
  price: string;
  currencyCode: string;
  compareAtPrice?: string;
  tags?: string[];
  variants?: { compareAtPrice?: { amount: string } }[];
}) => ({
  title: product.title,
  amount: product.price,
  currencyCode: product.currencyCode,
  compareAtAmount: productCompareAtAmount(product),
  badge: productBadge(product),
});

/** Percent saved when compareAtPrice is higher than price, else undefined. */
export const discountPercent = (
  amount: string,
  compareAtAmount: string | undefined
): number | undefined => {
  if (!compareAtAmount) return undefined;
  const price = Number.parseFloat(amount);
  const compareAt = Number.parseFloat(compareAtAmount);
  if (!price || !compareAt || compareAt <= price) return undefined;
  return Math.round((1 - price / compareAt) * 100);
};
