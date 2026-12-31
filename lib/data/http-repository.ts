import { TAGS, DEFAULT_OPTION, DEFAULT_TAX_RATE } from "../constants";
import type {
  Menu,
  PageWithPath,
  Product,
  ProductDetails,
  ProductVariant,
  SizeGuide,
} from "../types";
import { DEMO_SHIPPING_OPTIONS } from "./demo-repository";
import { filterAndSortProducts, paginateProducts } from "./repository";
import { normalizePromoCode } from "../cart";
import type {
  CreateOrderInput,
  FetchProductsOptions,
  PromoInfo,
  ShippingOptionInfo,
  StoreRepository,
} from "./repository";

/**
 * HTTP adapter: a real backend over REST, selected with
 * `DATA_SOURCE=http` + `BACKEND_API_URL` (see `lib/data/config.ts`).
 *
 * Expected backend contract (minimal — a Medusa/Strapi/custom API can be
 * mapped onto it with a thin serializer on the backend side):
 *
 *   GET  /products[?query&sortKey&reverse&collection]  -> Product[] (or {products|data|items: [...]})
 *   GET  /products/:handle                             -> Product (404 = unknown handle)
 *   GET  /homepage-items                               -> Product[] (optional; falls back to first products)
 *   GET  /menu                                         -> Menu[]    (optional; falls back to page links)
 *   GET  /pages                                        -> Page[]    (optional; no pages if absent)
 *   GET  /shipping-options                             -> [{id,label,eta,cost}] (optional; demo defaults)
 *   GET  /tax-rate                                     -> {rate: 0.2} or 0.2 (optional; DEFAULT_TAX_RATE)
 *   GET  /promo-codes/:code                            -> {percent: 10} (404 = invalid code)
 *   POST /orders                                       -> {id, status?}
 *   POST /newsletter                                   -> 2xx = subscribed
 *
 * `Product` is the DTO in `lib/types.ts`. The adapter is deliberately
 * lenient when normalizing: common aliases (`slug`, `name`, `image`,
 * `price.amount`, …) and missing optional fields (gallery, variants, seo)
 * are filled in the same way the demo catalog synthesizes them, so a
 * typical commerce/CMS payload works without changes here. If a backend's
 * payload differs more deeply (e.g. Shopify's GraphQL), write a vendor
 * adapter implementing `StoreRepository` instead of bending this one.
 *
 * Reads are cached for 60s (`next.revalidate`) and tagged (`products` /
 * `pages`) so a future webhook/admin can `revalidateTag(...)` on change.
 * Writes are never cached.
 */

export type HttpRepositoryConfig = {
  apiUrl: string;
  apiToken?: string;
};

type FetchFn = (input: string, init?: RequestInit) => Promise<Response>;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const str = (value: unknown): string =>
  value === undefined || value === null ? "" : String(value);

/** Accepts a bare array or common list envelopes: {products|data|items|results: []}. */
const unwrapList = (json: unknown, ...keys: string[]): unknown[] => {
  if (Array.isArray(json)) return json;
  if (isRecord(json)) {
    for (const key of [...keys, "data", "items", "results"]) {
      const value = json[key];
      if (Array.isArray(value)) return value;
    }
  }
  return [];
};

const escapeHtml = (value: string): string =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const toMoney = (value: unknown, fallbackCurrency: string) => ({
  amount: str(value),
  currencyCode: fallbackCurrency,
});

function normalizeVariant(
  raw: unknown,
  handle: string,
  index: number,
  fallbackPrice: string,
  fallbackCurrency: string
): ProductVariant | undefined {
  if (!isRecord(raw)) return undefined;

  const priceRaw = isRecord(raw.price) ? raw.price.amount : raw.price;
  const currencyCode =
    str(isRecord(raw.price) ? raw.price.currencyCode : raw.currencyCode) ||
    fallbackCurrency;

  const selectedOptions = Array.isArray(raw.selectedOptions)
    ? raw.selectedOptions
        .filter(isRecord)
        .map((option) => ({
          name: str(option.name),
          value: str(option.value),
        }))
        .filter((option) => option.name)
    : [];

  const quantityRaw =
    raw.quantityAvailable ?? raw.inventoryQuantity ?? raw.stock;
  const quantityAvailable =
    quantityRaw !== undefined && quantityRaw !== null
      ? Math.max(0, Math.floor(Number(quantityRaw)) || 0)
      : undefined;

  const compareAtRaw = isRecord(raw.compareAtPrice)
    ? raw.compareAtPrice.amount
    : raw.compareAtPrice;
  const compareAtCurrency = isRecord(raw.compareAtPrice)
    ? str(raw.compareAtPrice.currencyCode) || currencyCode
    : currencyCode;

  return {
    id: str(raw.id) || `${handle}--variant-${index + 1}`,
    title: str(raw.title),
    availableForSale: raw.availableForSale !== false,
    selectedOptions,
    price: toMoney(priceRaw ?? fallbackPrice, currencyCode),
    ...(compareAtRaw !== undefined && compareAtRaw !== null && str(compareAtRaw)
      ? { compareAtPrice: toMoney(compareAtRaw, compareAtCurrency) }
      : {}),
    ...(quantityAvailable !== undefined ? { quantityAvailable } : {}),
  };
}

function normalizeDetails(raw: unknown): ProductDetails | undefined {
  if (!isRecord(raw)) return undefined;
  const details: ProductDetails = {
    ...(str(raw.fabric) ? { fabric: str(raw.fabric) } : {}),
    ...(str(raw.care) ? { care: str(raw.care) } : {}),
    ...(str(raw.shippingReturns)
      ? { shippingReturns: str(raw.shippingReturns) }
      : {}),
    ...(str(raw.fit) ? { fit: str(raw.fit) } : {}),
  };
  return Object.keys(details).length ? details : undefined;
}

function normalizeSizeGuide(raw: unknown): SizeGuide | undefined {
  if (!isRecord(raw) || !Array.isArray(raw.rows)) return undefined;
  const columns = Array.isArray(raw.columns)
    ? raw.columns.map(str).filter(Boolean)
    : [];
  const rows = raw.rows
    .filter(isRecord)
    .map((row) => {
      const out: SizeGuide["rows"][number] = { size: str(row.size) };
      for (const key of Object.keys(row)) {
        if (key !== "size") out[key] = str(row[key]);
      }
      return out;
    })
    .filter((row) => row.size);
  if (!rows.length) return undefined;
  return { unit: str(raw.unit) || undefined, columns, rows };
}

/**
 * Normalizes one backend product payload into the storefront `Product`
 * DTO. Returns undefined for payloads without a handle/title, which the
 * list reads simply skip.
 */
export function normalizeProduct(raw: unknown): Product | undefined {
  if (!isRecord(raw)) return undefined;

  const handle = str(raw.handle ?? raw.slug);
  const title = str(raw.title ?? raw.name);
  if (!handle || !title) return undefined;

  const currencyCode = str(raw.currencyCode ?? raw.currency) || "USD";
  const variantsRaw = Array.isArray(raw.variants) ? raw.variants : [];
  const firstVariantPrice = isRecord(variantsRaw[0])
    ? isRecord(variantsRaw[0].price)
      ? variantsRaw[0].price.amount
      : variantsRaw[0].price
    : undefined;
  const price = str(raw.price ?? firstVariantPrice ?? "0");

  const images = Array.isArray(raw.images)
    ? raw.images
        .map((image) => {
          if (typeof image === "string") return { url: image, altText: title };
          if (!isRecord(image)) return undefined;
          const url = str(image.url ?? image.src);
          return url
            ? { url, altText: str(image.altText ?? image.alt) || title }
            : undefined;
        })
        .filter((image): image is { url: string; altText: string } =>
          Boolean(image)
        )
    : [];

  const featuredImage =
    str(raw.featuredImage ?? raw.image) || images[0]?.url || "";
  if (!images.length && featuredImage) {
    images.push({ url: featuredImage, altText: title });
  }

  const variants = variantsRaw
    .map((variant, index) =>
      normalizeVariant(variant, handle, index, price, currencyCode)
    )
    .filter((variant): variant is ProductVariant => Boolean(variant));

  // Same fallback as the demo catalog: a product with no declared variants
  // gets one purchasable default variant priced from `price`, so every
  // product page is buyable and the cookie cart can resolve it.
  if (!variants.length) {
    variants.push({
      id: `${handle}--default`,
      title: DEFAULT_OPTION,
      availableForSale: raw.availableForSale !== false,
      selectedOptions: [{ name: "Title", value: DEFAULT_OPTION }],
      price: { amount: price, currencyCode },
    });
  }

  const description = str(raw.description ?? raw.body);
  const seo = isRecord(raw.seo) ? raw.seo : undefined;

  return {
    id: str(raw.id) || handle,
    handle,
    title,
    description,
    descriptionHtml:
      str(raw.descriptionHtml) ||
      (description ? `<p>${escapeHtml(description)}</p>` : ""),
    availableForSale: raw.availableForSale !== false,
    price,
    ...(() => {
      const rawCompare = isRecord(raw.compareAtPrice)
        ? raw.compareAtPrice.amount
        : raw.compareAtPrice;
      const compareAt =
        str(rawCompare) ||
        variants.find((variant) => variant.compareAtPrice)?.compareAtPrice
          ?.amount ||
        "";
      return compareAt ? { compareAtPrice: compareAt } : {};
    })(),
    currencyCode,
    featuredImage,
    images,
    options: Array.isArray(raw.options)
      ? raw.options
          .filter(isRecord)
          .map((option, index) => ({
            id: str(option.id) || `${handle}-${index}`,
            name: str(option.name),
            values: Array.isArray(option.values) ? option.values.map(str) : [],
          }))
          .filter((option) => option.name)
      : [],
    variants,
    tags: Array.isArray(raw.tags) ? raw.tags.map(str) : [],
    ...(() => {
      const rank = Number(raw.salesRank ?? raw.sales_rank);
      return Number.isFinite(rank) ? { salesRank: rank } : {};
    })(),
    updatedAt:
      str(raw.updatedAt ?? raw.createdAt) || "1970-01-01T00:00:00.000Z",
    seo: {
      title: str(seo?.title),
      description: str(seo?.description),
    },
    ...(() => {
      const details = normalizeDetails(raw.details);
      const sizeGuide = normalizeSizeGuide(raw.sizeGuide);
      return {
        ...(details ? { details } : {}),
        ...(sizeGuide ? { sizeGuide } : {}),
      };
    })(),
  };
}

function normalizePage(raw: unknown): PageWithPath | undefined {
  if (!isRecord(raw)) return undefined;
  const path = str(raw.path ?? raw.handle ?? raw.slug);
  const title = str(raw.title ?? raw.name);
  if (!path || !title) return undefined;

  const body = str(raw.body ?? raw.bodyHtml ?? raw.content);
  const seo = isRecord(raw.seo) ? raw.seo : undefined;
  const epoch = "1970-01-01T00:00:00.000Z";

  return {
    id: str(raw.id) || `page-${path}`,
    title,
    handle: path,
    path,
    body,
    bodySummary: str(raw.bodySummary ?? raw.description),
    seo: {
      title: str(seo?.title) || title,
      description: str(seo?.description),
    },
    createdAt: str(raw.createdAt) || epoch,
    updatedAt: str(raw.updatedAt ?? raw.createdAt) || epoch,
  };
}

function normalizeMenu(raw: unknown): Menu[] {
  if (!isRecord(raw)) return [];
  const title = str(raw.title ?? raw.label ?? raw.name);
  const path = str(raw.path ?? raw.url ?? raw.href);
  return title && path ? [{ title, path }] : [];
}

function normalizeShippingOption(raw: unknown): ShippingOptionInfo | undefined {
  if (!isRecord(raw)) return undefined;
  const id = str(raw.id ?? raw.value ?? raw.slug);
  const cost = Number(raw.cost ?? raw.price ?? raw.amount);
  if (!id || Number.isNaN(cost)) return undefined;
  return {
    id,
    label: str(raw.label ?? raw.title ?? raw.name) || id,
    eta: str(raw.eta ?? raw.description),
    cost,
  };
}

export function createHttpRepository(
  config: HttpRepositoryConfig,
  fetchFn: FetchFn = (...args) => fetch(...args)
): StoreRepository {
  const baseUrl = config.apiUrl.replace(/\/+$/, "");
  const headers: Record<string, string> = {
    Accept: "application/json",
    ...(config.apiToken ? { Authorization: `Bearer ${config.apiToken}` } : {}),
  };

  const parseJson = async (response: Response): Promise<unknown> => {
    const text = await response.text();
    if (!text) return undefined;
    try {
      return JSON.parse(text) as unknown;
    } catch {
      return undefined;
    }
  };

  /** GETs JSON; `optional` turns a 404 into undefined instead of a throw. */
  const getJson = async (
    path: string,
    tags: string[],
    optional = false
  ): Promise<unknown> => {
    const response = await fetchFn(`${baseUrl}${path}`, {
      headers,
      next: { revalidate: 60, tags },
    } as RequestInit);
    if (response.status === 404 && optional) return undefined;
    if (!response.ok) {
      throw new Error(
        `Backend request failed: GET ${path} (${response.status})`
      );
    }
    return parseJson(response);
  };

  const getProducts = async (queryString = ""): Promise<Product[]> => {
    const json = await getJson(`/products${queryString}`, [TAGS.products]);
    const byHandle = new Map<string, Product>();
    for (const item of unwrapList(json, "products")) {
      const product = normalizeProduct(item);
      if (product && !byHandle.has(product.handle)) {
        byHandle.set(product.handle, product);
      }
    }
    return [...byHandle.values()];
  };

  const repository: StoreRepository = {
    async getAllProducts() {
      return getProducts();
    },

    async getProductByHandle(handle) {
      const json = await getJson(
        `/products/${encodeURIComponent(handle)}`,
        [TAGS.products],
        true
      );
      if (json !== undefined) {
        return normalizeProduct(json) ?? undefined;
      }
      // Backend may only implement the list endpoint: resolve from it.
      const all = await getProducts();
      return all.find((product) => product.handle === handle);
    },

    async fetchProducts(options: FetchProductsOptions = {}) {
      const params = new URLSearchParams();
      if (options.query) params.set("query", options.query);
      if (options.sortKey) params.set("sortKey", options.sortKey);
      if (options.reverse) params.set("reverse", String(options.reverse));
      if (options.collection) params.set("collection", options.collection);
      if (options.sizes?.length) params.set("sizes", options.sizes.join(","));
      if (options.colors?.length)
        params.set("colors", options.colors.join(","));
      if (options.minPrice !== undefined)
        params.set("minPrice", String(options.minPrice));
      if (options.maxPrice !== undefined)
        params.set("maxPrice", String(options.maxPrice));
      if (options.inStockOnly) params.set("inStockOnly", "true");
      if (options.onSaleOnly) params.set("onSaleOnly", "true");
      const queryString = params.toString() ? `?${params}` : "";

      const products = await getProducts(queryString);
      // Re-apply locally (idempotent when the backend already filtered):
      // guards against backends that ignore the parameters. For a named
      // collection the backend's `?collection=` result is authoritative,
      // so the demo keyword filter is not applied on top of it.
      const filtered = filterAndSortProducts(products, {
        query: options.query,
        sortKey: options.sortKey,
        reverse: options.reverse,
        sizes: options.sizes,
        colors: options.colors,
        minPrice: options.minPrice,
        maxPrice: options.maxPrice,
        inStockOnly: options.inStockOnly,
        onSaleOnly: options.onSaleOnly,
      });
      if (options.limit === undefined && options.offset === undefined) {
        return filtered;
      }
      return paginateProducts(filtered, options).products;
    },

    async fetchProductsPage(options: FetchProductsOptions = {}) {
      const all = await repository.fetchProducts({
        ...options,
        limit: undefined,
        offset: undefined,
      });
      return paginateProducts(all, options);
    },

    async getTaxRate() {
      const json = await getJson("/tax-rate", [TAGS.pages], true).catch(
        () => undefined
      );
      if (json !== undefined) {
        const rate = isRecord(json)
          ? Number(json.rate ?? json.value)
          : Number(json);
        if (Number.isFinite(rate)) return Math.min(1, Math.max(0, rate));
      }
      return DEFAULT_TAX_RATE;
    },

    async validatePromoCode(code: string) {
      const normalized = normalizePromoCode(code);
      if (!normalized) return undefined;
      const json = await getJson(
        `/promo-codes/${encodeURIComponent(normalized)}`,
        [TAGS.pages],
        true
      ).catch(() => undefined);
      if (!isRecord(json)) return undefined;
      const percent = Number(json.percent ?? json.discountPercent);
      if (!Number.isFinite(percent) || percent <= 0) return undefined;
      const promo: PromoInfo = {
        code: normalized,
        percent: Math.min(100, percent),
        ...(str(json.label) ? { label: str(json.label) } : {}),
      };
      return promo;
    },

    async getHomepageItems() {
      const json = await getJson(
        "/homepage-items",
        [TAGS.products],
        true
      ).catch(() => undefined);
      if (json !== undefined) {
        const items = unwrapList(json, "products")
          .map(normalizeProduct)
          .filter((product): product is Product => Boolean(product));
        if (items.length) return items;
      }
      return (await getProducts()).slice(0, 3);
    },

    async getCarouselProducts() {
      return getProducts();
    },

    async getMenu() {
      const json = await getJson("/menu", [TAGS.pages], true).catch(
        () => undefined
      );
      if (json !== undefined) {
        const menu = unwrapList(json, "menu").flatMap(normalizeMenu);
        if (menu.length) return menu;
      }
      const pages = await repository.getPages();
      return [
        { title: "Home", path: "/" },
        ...pages.map((page) => ({
          title: page.title,
          path: `/${page.path}`,
        })),
      ];
    },

    async getPages() {
      const json = await getJson("/pages", [TAGS.pages], true).catch(
        () => undefined
      );
      if (json === undefined) return [];
      return unwrapList(json, "pages")
        .map(normalizePage)
        .filter((page): page is PageWithPath => Boolean(page));
    },

    async getPageByPath(path) {
      const pages = await repository.getPages();
      return pages.find((page) => page.path === path);
    },

    async getShippingOptions() {
      const json = await getJson("/shipping-options", [TAGS.pages], true).catch(
        () => undefined
      );
      if (json !== undefined) {
        const options = unwrapList(json, "shippingOptions", "options")
          .map(normalizeShippingOption)
          .filter((option): option is ShippingOptionInfo => Boolean(option));
        if (options.length) return options;
      }
      return DEMO_SHIPPING_OPTIONS;
    },

    async createOrder(input: CreateOrderInput) {
      const response = await fetchFn(`${baseUrl}/orders`, {
        method: "POST",
        headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      if (!response.ok) {
        throw new Error(
          `Backend request failed: POST /orders (${response.status})`
        );
      }
      const json = await parseJson(response);
      const record = isRecord(json) ? json : {};
      return {
        id: str(record.id ?? record.orderId) || "unknown",
        status: str(record.status) || undefined,
      };
    },

    // POST /newsletter is optional in the contract: any failure (incl.
    // 404 when the backend has no such endpoint) reads as "not subscribed".
    async subscribeNewsletter(email: string) {
      try {
        const response = await fetchFn(`${baseUrl}/newsletter`, {
          method: "POST",
          headers: { ...headers, "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        });
        return response.ok;
      } catch {
        return false;
      }
    },
  };

  return repository;
}
