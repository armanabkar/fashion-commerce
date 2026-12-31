import type { SortFilterItem } from "../constants";
import { isVariantInStock } from "../stock";
import type { CartLineCookie } from "../cart";
import type { Menu, PageWithPath, Product } from "../types";

/**
 * The storefront data-access contract (Data Access Layer).
 *
 * Everything the UI needs from a backend is declared here, in terms of the
 * shared DTOs in `lib/types.ts`. Pages and components only ever import from
 * `lib/data` — never from a fixture file or a vendor SDK directly — so the
 * storage behind the shop can be swapped by changing configuration:
 *
 * - `lib/data/demo-repository.ts` — the local demo catalog (`lib/demo-data.ts`).
 * - `lib/data/http-repository.ts` — any backend speaking the REST contract documented
 *   in `lib/data/http-repository.ts` / the README "Backend" section.
 *
 * A future adapter (Shopify Storefront API, Prisma/Postgres, Supabase, …)
 * only has to implement this interface and be selected in `lib/data/index.ts`;
 * no page or component changes.
 */

export type FetchProductsOptions = {
  query?: string;
  sortKey?: SortFilterItem["sortKey"];
  reverse?: boolean;
  /**
   * Collection slug. The demo adapter applies the keyword matching from
   * `lib/collections.ts`; an HTTP backend receives it as `?collection=`
   * and is trusted to return that collection's products.
   */
  collection?: string;
  /** Keep products having a variant with one of these Size values. */
  sizes?: string[];
  /** Keep products having a variant with one of these Color values. */
  colors?: string[];
  /** Inclusive product-price bounds (store currency). */
  minPrice?: number;
  maxPrice?: number;
  /** Keep only products with at least one purchasable in-stock variant. */
  inStockOnly?: boolean;
  /** Keep only products with a compare-at (sale) price above price. */
  onSaleOnly?: boolean;
  /** Pagination: max products to return (fetchProductsPage). */
  limit?: number;
  /** Pagination: products to skip (fetchProductsPage). */
  offset?: number;
};

export type ProductsPage = {
  products: Product[];
  /** Total matching products before pagination. */
  total: number;
  offset: number;
  limit: number;
  hasMore: boolean;
};

/** A validated promo code quoted by the backend/demo catalogue. */
export type PromoInfo = {
  /** Canonical upper-case code. */
  code: string;
  /** Whole percent off the subtotal (10 = 10%). */
  percent: number;
  label?: string;
};

/**
 * Pure query + sort shared by the demo and HTTP adapters. Applying it in
 * both places means the storefront behaves the same even if a backend
 * ignores the `query`/`sortKey`/`reverse` parameters we send it.
 * Never mutates the input array.
 */
const hasOptionValue = (
  product: Product,
  optionNames: string[],
  values: string[]
) => {
  const wanted = new Set(values.map((value) => value.toLowerCase()));
  return product.variants.some((variant) =>
    variant.selectedOptions.some(
      (option) =>
        optionNames.includes(option.name.toLowerCase()) &&
        wanted.has(option.value.toLowerCase())
    )
  );
};

const isOnSale = (product: Product): boolean => {
  const compareAtRaw =
    product.compareAtPrice ??
    product.variants.find((variant) => variant.compareAtPrice)?.compareAtPrice
      ?.amount;
  if (!compareAtRaw) return false;
  const compareAt = Number.parseFloat(compareAtRaw);
  return (
    Number.isFinite(compareAt) && compareAt > Number.parseFloat(product.price)
  );
};

export const filterAndSortProducts = (
  products: Product[],
  options: FetchProductsOptions = {}
): Product[] => {
  const { query, sortKey, reverse } = options;
  let result = [...products];

  if (query) {
    const needle = query.toLowerCase();
    result = result.filter((item) =>
      `${item.title} ${item.handle} ${item.description}`
        .toLowerCase()
        .includes(needle)
    );
  }

  if (options.sizes?.length) {
    result = result.filter((item) =>
      hasOptionValue(item, ["size"], options.sizes!)
    );
  }
  if (options.colors?.length) {
    result = result.filter((item) =>
      hasOptionValue(item, ["color", "colour"], options.colors!)
    );
  }
  if (options.minPrice !== undefined && Number.isFinite(options.minPrice)) {
    const min = options.minPrice;
    result = result.filter((item) => Number.parseFloat(item.price) >= min);
  }
  if (options.maxPrice !== undefined && Number.isFinite(options.maxPrice)) {
    const max = options.maxPrice;
    result = result.filter((item) => Number.parseFloat(item.price) <= max);
  }
  if (options.inStockOnly) {
    result = result.filter(
      (item) =>
        item.availableForSale &&
        item.variants.some((variant) => isVariantInStock(variant))
    );
  }
  if (options.onSaleOnly) {
    result = result.filter(isOnSale);
  }

  if (sortKey === "PRICE") {
    result.sort(
      (a, b) => Number.parseFloat(a.price) - Number.parseFloat(b.price)
    );
  } else if (sortKey === "BEST_SELLING") {
    // Lower salesRank = more popular; unranked products keep relative order last.
    result.sort(
      (a, b) =>
        (a.salesRank ?? Number.POSITIVE_INFINITY) -
        (b.salesRank ?? Number.POSITIVE_INFINITY)
    );
  } else if (sortKey === "CREATED_AT") {
    result.sort(
      (a, b) =>
        new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime()
    );
  }
  // RELEVANCE keeps catalog order (backend relevance is authoritative).

  if (reverse && (sortKey === "PRICE" || sortKey === "CREATED_AT")) {
    result.reverse();
  }

  return result;
};

/** Slices one page out of a full filtered list. Exported for adapters/tests. */
export const paginateProducts = (
  products: Product[],
  options: FetchProductsOptions = {}
): ProductsPage => {
  const offset = Math.max(0, Math.floor(options.offset ?? 0) || 0);
  const limit =
    options.limit !== undefined && Number.isFinite(options.limit)
      ? Math.max(0, Math.floor(options.limit))
      : products.length;
  const page = products.slice(offset, offset + limit);
  return {
    products: page,
    total: products.length,
    offset,
    limit,
    hasMore: offset + page.length < products.length,
  };
};

export type ShippingOptionInfo = {
  id: string;
  label: string;
  eta: string;
  /** Server-quoted cost in the store currency. Never trust a client-sent price. */
  cost: number;
};

export type CreateOrderInput = {
  customer: {
    email: string;
    phone?: string;
  };
  shippingAddress: {
    firstName: string;
    lastName: string;
    address: string;
    city: string;
    state?: string;
    zipCode: string;
    specialInstructions?: string;
  };
  shippingOption: string;
  /**
   * Cart lines resolved from the httpOnly cookie on the server. Prices are
   * deliberately absent: the backend must re-resolve and re-price every
   * line itself, exactly like `buildCart` does for display.
   */
  lines: CartLineCookie[];
  /** Server-validated promo code applied to this order, when any. */
  promoCode?: string;
};

export type CreateOrderResult = {
  id: string;
  status?: string;
  /** True only for the demo adapter, which records nothing. */
  demo?: boolean;
};

export interface StoreRepository {
  /** Every product reachable by URL (the full catalog). */
  getAllProducts(): Promise<Product[]>;
  /** One product by URL handle, with purchasable variants, or undefined. */
  getProductByHandle(handle: string): Promise<Product | undefined>;
  /** Catalog search/filter/sort used by /search and collection pages. */
  fetchProducts(options?: FetchProductsOptions): Promise<Product[]>;
  /** Paginated variant of fetchProducts for search/collection pages. */
  fetchProductsPage(options?: FetchProductsOptions): Promise<ProductsPage>;
  /** Tax rate as a fraction (0.2 = 20%) quoted by the backend/store config. */
  getTaxRate(): Promise<number>;
  /** Validates a promo code; undefined when unknown/expired. */
  validatePromoCode(code: string): Promise<PromoInfo | undefined>;
  /** The three featured tiles on the homepage. */
  getHomepageItems(): Promise<Product[]>;
  /** Products shown in the homepage marquee carousel. */
  getCarouselProducts(): Promise<Product[]>;
  getMenu(): Promise<Menu[]>;
  getPages(): Promise<PageWithPath[]>;
  getPageByPath(path: string): Promise<PageWithPath | undefined>;
  getShippingOptions(): Promise<ShippingOptionInfo[]>;
  createOrder(input: CreateOrderInput): Promise<CreateOrderResult>;
  /** Records a newsletter signup. False when the backend rejects it. */
  subscribeNewsletter(email: string): Promise<boolean>;
}
