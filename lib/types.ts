export type Product = {
  id: string;
  handle: string;
  availableForSale: boolean;
  title: string;
  description: string;
  descriptionHtml: string;
  options: ProductOption[];
  price: string;
  /** Pre-discount price for sale display, when this product is on sale. */
  compareAtPrice?: string;
  featuredImage: string;
  images: { url: string; altText: string }[];
  variants: ProductVariant[];
  currencyCode: string;
  tags: string[];
  /** Lower = more popular; drives the BEST_SELLING ("Trending") sort. */
  salesRank?: number;
  updatedAt: string;
  seo: SEO;
  /** Fabric/care/shipping copy shown in product-page accordions. */
  details?: ProductDetails;
  /** Size chart shown in the size-guide modal. */
  sizeGuide?: SizeGuide;
};

export type ProductDetails = {
  fabric?: string;
  care?: string;
  shippingReturns?: string;
  fit?: string;
};

export type SizeGuide = {
  unit?: string;
  columns: string[];
  rows: Array<{ size: string; [measurement: string]: string }>;
};

/**
 * Lightweight product shape for client components (recently-viewed
 * rail): only what tiles render. Passing full Product objects to the
 * client serializes variants/images/descriptions into the RSC payload
 * for no reason — map through `productSummary` in lib/utils instead.
 */
export type ProductSummary = {
  handle: string;
  title: string;
  price: string;
  currencyCode: string;
  featuredImage: string;
  compareAtPrice?: string;
  tags: string[];
};

export type SEO = {
  title: string;
  description: string;
};

export type ProductOption = {
  id: string;
  name: string;
  values: string[];
};

export type ProductVariant = {
  id: string;
  title: string;
  availableForSale: boolean;
  selectedOptions: {
    name: string;
    value: string;
  }[];
  price: Money;
  /** Pre-discount price when this variant is on sale. */
  compareAtPrice?: Money;
  /**
   * Units in stock. Undefined means the backend does not track stock for
   * this variant (then only `availableForSale` gates purchasability).
   */
  quantityAvailable?: number;
};

export type Menu = {
  title: string;
  path: string;
};

export type Cart = {
  id: string;
  checkoutUrl: string;
  /** Canonical (upper-case) applied promo code, when one is active. */
  promoCode?: string;
  cost: {
    subtotalAmount: Money;
    /** Discount from `promoCode`; zero when no promo is applied. */
    discountAmount: Money;
    totalAmount: Money;
    totalTaxAmount: Money;
  };
  lines: CartItem[];
  totalQuantity: number;
};

export type CartItem = {
  id: string;
  quantity: number;
  cost: {
    totalAmount: Money;
  };
  merchandise: {
    id: string;
    title: string;
    selectedOptions: {
      name: string;
      value: string;
    }[];
    product: Product;
  };
};

export type Money = {
  amount: string;
  currencyCode: string;
};

export type Page = {
  id: string;
  title: string;
  handle: string;
  body: string;
  bodySummary: string;
  seo?: SEO;
  createdAt: string;
  updatedAt: string;
};

/**
 * A CMS/backend page as routed by `app/[page]`: `path` is the URL segment
 * (for the demo catalog it mirrors `handle`). The data layer
 * (`lib/data/repository.ts`) always returns pages in this shape.
 */
export type PageWithPath = Page & { path: string };

export type MerchandiseSearchParams = {
  [key: string]: string;
};

export type Combination = {
  id: string;
  availableForSale: boolean;
  [key: string]: string | boolean; // ie. { color: 'Red', size: 'Large', ... }
};
