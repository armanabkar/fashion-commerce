import { DEFAULT_TAX_RATE } from "../constants";
import { normalizePromoCode } from "../cart";
import { getCollectionKeywords } from "../collections";
import {
  getAllProducts as getDemoAllProducts,
  getProductByHandle as getDemoProductByHandle,
  homepageItems,
  menu,
  pages,
  products,
} from "../demo-data";
import { filterAndSortProducts, paginateProducts } from "./repository";
import type {
  FetchProductsOptions,
  PromoInfo,
  ShippingOptionInfo,
  StoreRepository,
} from "./repository";

/**
 * Demo adapter: serves the local catalog from `lib/demo-data.ts`.
 *
 * This is the default (`DATA_SOURCE` unset or `demo`), so the shop keeps
 * working with no backend, database or API keys — exactly as before the
 * data layer existed. Prices/stock are still resolved server-side for the
 * cart; `createOrder` records nothing.
 */

export const DEMO_SHIPPING_OPTIONS: ShippingOptionInfo[] = [
  { id: "economy", label: "Economy", eta: "5 to 8 business days", cost: 4.9 },
  { id: "standard", label: "Standard", eta: "3 to 4 business days", cost: 6.9 },
];

/** Demo promo catalogue. A real backend validates codes against its own list. */
export const DEMO_PROMOS: PromoInfo[] = [
  { code: "WELCOME10", percent: 10, label: "10% off your order" },
  { code: "FASHION20", percent: 20, label: "20% off your order" },
];

function demoTaxRate(): number {
  const parsed = Number.parseFloat(process.env.TAX_RATE ?? "");
  if (Number.isFinite(parsed)) return Math.min(1, Math.max(0, parsed));
  return DEFAULT_TAX_RATE;
}

export const demoRepository: StoreRepository = {
  async getAllProducts() {
    return getDemoAllProducts();
  },

  async getProductByHandle(handle) {
    return getDemoProductByHandle(handle);
  },

  async fetchProducts(options: FetchProductsOptions = {}) {
    const { collection, limit, offset, ...rest } = options;
    let all = getDemoAllProducts();

    if (collection) {
      // The demo catalog has no collection field, so collection membership is
      // the keyword matching from lib/collections.ts (single source of truth).
      const keywords = getCollectionKeywords(collection);
      if (!keywords) return [];
      all = all.filter((product) =>
        keywords.some((keyword) =>
          `${product.title} ${product.handle}`.toLowerCase().includes(keyword)
        )
      );
    }

    const filtered = filterAndSortProducts(all, rest);
    if (limit === undefined && offset === undefined) return filtered;
    return paginateProducts(filtered, { limit, offset }).products;
  },

  async fetchProductsPage(options: FetchProductsOptions = {}) {
    const all = await demoRepository.fetchProducts({
      ...options,
      limit: undefined,
      offset: undefined,
    });
    return paginateProducts(all, options);
  },

  async getTaxRate() {
    return demoTaxRate();
  },

  async validatePromoCode(code: string) {
    const normalized = normalizePromoCode(code);
    if (!normalized) return undefined;
    return DEMO_PROMOS.find((promo) => promo.code === normalized);
  },

  async getHomepageItems() {
    return homepageItems;
  },

  async getCarouselProducts() {
    return products;
  },

  async getMenu() {
    return menu;
  },

  async getPages() {
    return pages;
  },

  async getPageByPath(path) {
    return pages.find((page) => page.path === path);
  },

  async getShippingOptions() {
    return DEMO_SHIPPING_OPTIONS;
  },

  async createOrder() {
    // Demo checkout: nothing is persisted, charged or emailed.
    return { id: "demo-order", status: "placed", demo: true };
  },

  async subscribeNewsletter() {
    // Demo: accepts any syntactically plausible email (validated in the
    // Server Action) and records nothing.
    return true;
  },
};
