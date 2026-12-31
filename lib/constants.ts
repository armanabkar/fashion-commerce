export type SortFilterItem = {
  title: string;
  slug: string | null;
  sortKey: "RELEVANCE" | "BEST_SELLING" | "CREATED_AT" | "PRICE";
  reverse: boolean;
};

export const defaultSort: SortFilterItem = {
  title: "Relevance",
  slug: null,
  sortKey: "RELEVANCE",
  reverse: false,
};

export const sorting: SortFilterItem[] = [
  defaultSort,
  {
    title: "Trending",
    slug: "trending-desc",
    sortKey: "BEST_SELLING",
    reverse: false,
  }, // asc
  {
    title: "Latest arrivals",
    slug: "latest-desc",
    sortKey: "CREATED_AT",
    reverse: true,
  },
  {
    title: "Price: Low to high",
    slug: "price-asc",
    sortKey: "PRICE",
    reverse: false,
  }, // asc
  {
    title: "Price: High to low",
    slug: "price-desc",
    sortKey: "PRICE",
    reverse: true,
  },
];

export const TAGS = {
  cart: "cart",
  wishlist: "wishlist",
  // Cache tags for backend-backed reads (see lib/data/http-repository.ts). A future
  // admin UI or webhook can call `revalidateTag(TAGS.products)` after a
  // product change instead of waiting for the fetch TTL to expire.
  products: "products",
  pages: "pages",
};

export const HIDDEN_PRODUCT_TAG = "nextjs-frontend-hidden";
export const DEFAULT_OPTION = "Default Title";

/** Default VAT/tax rate (0–1) when a backend does not quote one. Demo adapters may override via TAX_RATE. */
export const DEFAULT_TAX_RATE = 0.2;

/** At or below this many units left, the UI shows a low-stock hint. */
export const LOW_STOCK_THRESHOLD = 5;

/** Products per search/collection page. */
export const PRODUCTS_PAGE_SIZE = 12;

/**
 * Net subtotal (after promo discount) at/above which shipping is free.
 * Demo/storefront policy — a backend may instead quote free shipping
 * directly through its shipping options.
 */
export const FREE_SHIPPING_THRESHOLD = 75;

/** Generic apparel size chart used when a product has no size guide of its own. */
export const DEFAULT_SIZE_GUIDE = {
  unit: "cm",
  columns: ["Chest", "Waist", "Length"],
  rows: [
    { size: "XS", Chest: "35", Waist: "29", Length: "24" },
    { size: "S", Chest: "38", Waist: "32", Length: "25" },
    { size: "M", Chest: "40", Waist: "34", Length: "26" },
    { size: "L", Chest: "43", Waist: "37", Length: "27" },
    { size: "XL", Chest: "46", Waist: "40", Length: "28" },
  ],
};
