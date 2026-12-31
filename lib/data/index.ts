import { cache } from "react";
import { buildCart, findVariantInProduct, type StoredCart } from "../cart";
import type { Cart, Product } from "../types";
import { getDataConfig } from "./config";
import { demoRepository } from "./demo-repository";
import { createHttpRepository } from "./http-repository";
import type {
  CreateOrderInput,
  FetchProductsOptions,
  StoreRepository,
} from "./repository";

/**
 * Server-only entry point to the storefront data layer.
 *
 * Import from `@/lib/data` in Server Components, Server Actions and route
 * files (pages, sitemap, metadata, …) — never in Client Components, and
 * never import `lib/demo-data` or a backend SDK directly. The functions
 * below are memoized per request with React `cache()`, and the adapter is
 * selected from `DATA_SOURCE` / `BACKEND_API_URL` on every call so the
 * demo catalog (`demo`, default) and a real backend (`http`) are a
 * configuration change, not a code change.
 */

function getRepository(): StoreRepository {
  const config = getDataConfig();
  if (config.source === "http" && config.apiUrl) {
    return createHttpRepository({
      apiUrl: config.apiUrl,
      apiToken: config.apiToken,
    });
  }
  return demoRepository;
}

export const getAllProducts = cache(async (): Promise<Product[]> => {
  return getRepository().getAllProducts();
});

export const getProductByHandle = cache(
  async (handle: string): Promise<Product | undefined> => {
    return getRepository().getProductByHandle(handle);
  }
);

export const fetchProducts = cache(
  async (options: FetchProductsOptions = {}): Promise<Product[]> => {
    return getRepository().fetchProducts(options);
  }
);

export const fetchProductsPage = cache(
  async (options: FetchProductsOptions = {}) => {
    return getRepository().fetchProductsPage(options);
  }
);

export const getTaxRate = cache(async (): Promise<number> => {
  return getRepository().getTaxRate();
});

export async function validatePromoCode(code: string) {
  return getRepository().validatePromoCode(code);
}

export const getHomepageItems = cache(async (): Promise<Product[]> => {
  return getRepository().getHomepageItems();
});

export const getCarouselProducts = cache(async (): Promise<Product[]> => {
  return getRepository().getCarouselProducts();
});

export const getMenu = cache(async () => {
  return getRepository().getMenu();
});

export const getPages = cache(async () => {
  return getRepository().getPages();
});

export const getPageByPath = cache(async (path: string) => {
  return getRepository().getPageByPath(path);
});

export const getShippingOptions = cache(async () => {
  return getRepository().getShippingOptions();
});

export async function createOrder(input: CreateOrderInput) {
  return getRepository().createOrder(input);
}

export async function subscribeNewsletter(email: string): Promise<boolean> {
  return getRepository().subscribeNewsletter(email);
}

/**
 * Async variant resolution against the configured catalog, mirroring
 * `findVariant` in `lib/cart.ts` (product and variant must both be
 * available for sale). Used by the cart Server Actions.
 */
export async function resolveVariant(handle: string, variantId: string) {
  const product = await getProductByHandle(handle);
  if (!product) return undefined;
  return findVariantInProduct(product, variantId);
}

/**
 * Builds the display cart from the stored cookie cart by resolving every
 * line against the configured catalog, so prices/availability/stock
 * always come from the current backend data — never from the client.
 * The promo code (if any) is re-validated and the tax rate re-quoted on
 * every resolve; an invalid/expired code is silently dropped.
 */
export const resolveCart = cache(
  async (stored: StoredCart): Promise<Cart | undefined> => {
    const byHandle = new Map<string, Product | undefined>();
    for (const line of stored.lines) {
      if (!byHandle.has(line.handle)) {
        byHandle.set(line.handle, await getProductByHandle(line.handle));
      }
    }

    const [taxRate, promo] = await Promise.all([
      getTaxRate(),
      stored.promoCode
        ? validatePromoCode(stored.promoCode)
        : Promise.resolve(undefined),
    ]);

    return buildCart(stored.lines, (handle) => byHandle.get(handle), {
      taxRate,
      discountPercent: promo?.percent,
      promoCode: promo?.code,
    });
  }
);

// Re-exported for callers that need the contract types alongside the reads.
export type {
  CreateOrderInput,
  CreateOrderResult,
  FetchProductsOptions,
  ProductsPage,
  PromoInfo,
  ShippingOptionInfo,
} from "./repository";
export { getDataConfig } from "./config";
export type { DataConfig, DataSource } from "./config";
