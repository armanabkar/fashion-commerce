import { DEFAULT_OPTION } from "./constants";
import type { SortFilterItem } from "./constants";
import type { Menu, Page, Product } from "./types";

export const products: Product[] = [
  {
    id: "1",
    title: "Acme Baby Cap",
    featuredImage: "/images/1-1.webp",
    handle: "Acme-Baby-Cap",
    price: "10",
    currencyCode: "USD",
    availableForSale: true,
    description: "",
    descriptionHtml: "",
    images: [],
    options: [],
    variants: [],
    tags: [],
    updatedAt: "2024-05-01T00:00:00.000Z",
    seo: { title: "", description: "" },
  },
  {
    id: "2",
    title: "Acme Mug",
    featuredImage: "/images/6.webp",
    handle: "Acme-Mug",
    price: "15",
    currencyCode: "USD",
    availableForSale: true,
    description: "",
    descriptionHtml: "",
    images: [],
    options: [],
    variants: [],
    tags: [],
    updatedAt: "2024-05-01T00:00:00.000Z",
    seo: { title: "", description: "" },
  },
  {
    id: "3",
    title: "Acme Hoodie",
    featuredImage: "/images/5.webp",
    handle: "Acme-Hoodie",
    price: "50",
    compareAtPrice: "65",
    tags: ["bestseller"],
    salesRank: 3,
    currencyCode: "USD",
    availableForSale: true,
    description: "",
    descriptionHtml: "",
    images: [],
    options: [],
    variants: [],
    updatedAt: "2024-05-01T00:00:00.000Z",
    seo: { title: "", description: "" },
  },
  {
    id: "4",
    title: "Acme Baby Onesie",
    featuredImage: "/images/2.webp",
    handle: "Acme-Baby-Onesie",
    price: "10",
    currencyCode: "USD",
    availableForSale: true,
    description: "",
    descriptionHtml: "",
    images: [],
    options: [],
    variants: [],
    tags: [],
    updatedAt: "2024-05-01T00:00:00.000Z",
    seo: { title: "", description: "" },
  },
  {
    id: "5",
    title: "Acme Baby Cap",
    featuredImage: "/images/1-1.webp",
    handle: "Acme-Baby-Cap-2",
    price: "10",
    currencyCode: "USD",
    availableForSale: true,
    description: "",
    descriptionHtml: "",
    images: [],
    options: [],
    variants: [],
    tags: [],
    updatedAt: "2024-05-01T00:00:00.000Z",
    seo: { title: "", description: "" },
  },
  {
    id: "6",
    title: "Acme Mug",
    featuredImage: "/images/6.webp",
    handle: "Acme-Mug-2",
    price: "15",
    currencyCode: "USD",
    availableForSale: true,
    description: "",
    descriptionHtml: "",
    images: [],
    options: [],
    variants: [],
    tags: [],
    updatedAt: "2024-05-01T00:00:00.000Z",
    seo: { title: "", description: "" },
  },
  {
    id: "7",
    title: "Acme Hoodie",
    featuredImage: "/images/5.webp",
    handle: "Acme-Hoodie-2",
    price: "50",
    currencyCode: "USD",
    availableForSale: true,
    description: "",
    descriptionHtml: "",
    images: [],
    options: [],
    variants: [],
    tags: [],
    updatedAt: "2024-05-01T00:00:00.000Z",
    seo: { title: "", description: "" },
  },
  {
    id: "8",
    title: "Acme Baby Onesie",
    featuredImage: "/images/2.webp",
    handle: "Acme-Baby-Onesie-2",
    price: "10",
    currencyCode: "USD",
    availableForSale: true,
    description: "",
    descriptionHtml: "",
    images: [],
    options: [],
    variants: [],
    tags: [],
    updatedAt: "2024-05-01T00:00:00.000Z",
    seo: { title: "", description: "" },
  },
  {
    id: "9",
    title: "Acme Baby Cap",
    featuredImage: "/images/1-1.webp",
    handle: "Acme-Baby-Cap-3",
    price: "10",
    currencyCode: "USD",
    availableForSale: true,
    description: "",
    descriptionHtml: "",
    images: [],
    options: [],
    variants: [],
    tags: [],
    updatedAt: "2024-05-01T00:00:00.000Z",
    seo: { title: "", description: "" },
  },
  {
    id: "10",
    title: "Acme Mug",
    featuredImage: "/images/6.webp",
    handle: "Acme-Mug-3",
    price: "15",
    currencyCode: "USD",
    availableForSale: true,
    description: "",
    descriptionHtml: "",
    images: [],
    options: [],
    variants: [],
    tags: [],
    updatedAt: "2024-05-01T00:00:00.000Z",
    seo: { title: "", description: "" },
  },
  {
    id: "11",
    title: "Acme Hoodie",
    featuredImage: "/images/5.webp",
    handle: "Acme-Hoodie-3",
    price: "50",
    currencyCode: "USD",
    availableForSale: true,
    description: "",
    descriptionHtml: "",
    images: [],
    options: [],
    variants: [],
    tags: [],
    updatedAt: "2024-05-01T00:00:00.000Z",
    seo: { title: "", description: "" },
  },
  {
    id: "12",
    title: "Acme Baby Onesie",
    featuredImage: "/images/2.webp",
    handle: "Acme-Baby-Onesie-3",
    price: "10",
    currencyCode: "USD",
    availableForSale: true,
    description: "",
    descriptionHtml: "",
    images: [],
    options: [],
    variants: [],
    tags: [],
    updatedAt: "2024-05-01T00:00:00.000Z",
    seo: { title: "", description: "" },
  },
];

export const menu: Menu[] = [
  { title: "Home", path: "/" },
  { title: "About", path: "/about" },
  { title: "Terms & Conditions", path: "/terms-conditions" },
  { title: "Shipping & Return Policy", path: "/shipping-return-policy" },
  { title: "Privacy Policy", path: "/privacy-policy" },
  { title: "FAQ", path: "/frequently-asked-questions" },
];

export const pages: Array<Page & { path: string }> = [
  {
    title: "About",
    id: "page-about",
    handle: "about",
    path: "about",
    seo: {
      title: "About",
      description:
        "Learn about Fashion Commerce, a modern demo storefront built with Next.js, React and Tailwind CSS.",
    },
    body: "<p>Fashion Commerce is a modern demo storefront built with Next.js 16 (App Router), React 19, TypeScript and Tailwind CSS v4.</p><p>It runs on a local demo catalog in <code>lib/demo-data.ts</code>, so no external service, database or API keys are required.</p><p>Highlights:</p><ul><li>Server Components and Suspense</li><li>Cache Components and Partial Prefetching</li><li>Cookie-backed cart with server-side price resolution</li><li>Server Actions for cart mutations</li><li>Dynamic Open Graph images and JSON-LD product schema</li><li>Sitemap, robots and responsive layouts</li><li>Automatic light/dark mode</li><li>Vitest and Testing Library test suite</li></ul>",
    bodySummary:
      "Fashion Commerce is a modern demo storefront built with Next.js, React and Tailwind CSS.",
    createdAt: "2024-05-01T00:00:00.000Z",
    updatedAt: "2024-05-01T00:00:00.000Z",
  },
  {
    title: "Terms & Conditions",
    id: "page-terms-conditions",
    handle: "terms-conditions",
    path: "terms-conditions",
    seo: {
      title: "Terms & Conditions",
      description:
        "Fashion Commerce is a modern demo storefront built with Next.js, React and Tailwind CSS.",
    },
    body: "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Nam libero justo laoreet sit amet cursus sit. Dictumst quisque sagittis purus sit amet volutpat consequat. Egestas diam in arcu cursus euismod. Sed faucibus turpis in eu mi bibendum. Consectetur libero id faucibus nisl. Quisque id diam vel quam elementum. Eros donec ac odio tempor orci dapibus ultrices. Turpis tincidunt id aliquet risus. Pellentesque eu tincidunt tortor aliquam nulla facilisi cras fermentum odio.",
    bodySummary:
      "Fashion Commerce is a modern demo storefront built with Next.js, React and Tailwind CSS.",
    createdAt: "2024-05-01T00:00:00.000Z",
    updatedAt: "2024-05-01T00:00:00.000Z",
  },
  {
    title: "Shipping & Return Policy",
    id: "page-shipping-return-policy",
    handle: "shipping-return-policy",
    path: "shipping-return-policy",
    seo: {
      title: "Shipping & Return Policy",
      description:
        "Fashion Commerce is a modern demo storefront built with Next.js, React and Tailwind CSS.",
    },
    body: "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Nam libero justo laoreet sit amet cursus sit. Dictumst quisque sagittis purus sit amet volutpat consequat. Egestas diam in arcu cursus euismod. Sed faucibus turpis in eu mi bibendum. Consectetur libero id faucibus nisl. Quisque id diam vel quam elementum. Eros donec ac odio tempor orci dapibus ultrices. Turpis tincidunt id aliquet risus. Pellentesque eu tincidunt tortor aliquam nulla facilisi cras fermentum odio.",
    bodySummary:
      "Fashion Commerce is a modern demo storefront built with Next.js, React and Tailwind CSS.",
    createdAt: "2024-05-01T00:00:00.000Z",
    updatedAt: "2024-05-01T00:00:00.000Z",
  },
  {
    title: "Privacy Policy",
    id: "page-privacy-policy",
    handle: "privacy-policy",
    path: "privacy-policy",
    seo: {
      title: "Privacy Policy",
      description:
        "Fashion Commerce is a modern demo storefront built with Next.js, React and Tailwind CSS.",
    },
    body: "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Nam libero justo laoreet sit amet cursus sit. Dictumst quisque sagittis purus sit amet volutpat consequat. Egestas diam in arcu cursus euismod. Sed faucibus turpis in eu mi bibendum. Consectetur libero id faucibus nisl. Quisque id diam vel quam elementum. Eros donec ac odio tempor orci dapibus ultrices. Turpis tincidunt id aliquet risus. Pellentesque eu tincidunt tortor aliquam nulla facilisi cras fermentum odio.",
    bodySummary:
      "Fashion Commerce is a modern demo storefront built with Next.js, React and Tailwind CSS.",
    createdAt: "2024-05-01T00:00:00.000Z",
    updatedAt: "2024-05-01T00:00:00.000Z",
  },
  {
    title: "Frequently Asked Questions",
    id: "page-frequently-asked-questions",
    handle: "frequently-asked-questions",
    path: "frequently-asked-questions",
    seo: {
      title: "Frequently Asked Questions",
      description:
        "Fashion Commerce is a modern demo storefront built with Next.js, React and Tailwind CSS.",
    },
    body: "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Nam libero justo laoreet sit amet cursus sit. Dictumst quisque sagittis purus sit amet volutpat consequat. Egestas diam in arcu cursus euismod. Sed faucibus turpis in eu mi bibendum. Consectetur libero id faucibus nisl. Quisque id diam vel quam elementum. Eros donec ac odio tempor orci dapibus ultrices. Turpis tincidunt id aliquet risus. Pellentesque eu tincidunt tortor aliquam nulla facilisi cras fermentum odio.",
    bodySummary:
      "Fashion Commerce is a modern demo storefront built with Next.js, React and Tailwind CSS.",
    createdAt: "2024-05-01T00:00:00.000Z",
    updatedAt: "2024-05-01T00:00:00.000Z",
  },
];

export const product: Product = {
  id: "1",
  title: "Acme Baby Cap",
  featuredImage: "/images/1-1.webp",
  handle: "Acme-Baby-Cap",
  price: "10",
  currencyCode: "USD",
  availableForSale: true,
  description: "sasasa",
  descriptionHtml:
    "<div><p>Step into summer! Every time your head looks down, you'll see these beauties, and your mood bounces right back up.</p><p>Sleek, easy, and effortlessly stylish. Acme Slip-On Shoes are the ultimate get-up-and-go footwear. The low-profile slip-on canvas upper offers unbeatable convenience, while the clean design makes this all-white slip-on the perfect choice for anyone with places to go and things to do. One of the most popular designs, these shoes are the perfect middle ground between style and convenience.</p><ul><li>Iconic slip-on shoe</li><li>Low profile canvas uppers</li><li>Supportive padded collars</li><li>Elastic side accents</li><li>Signature rubber waffle outsoles</li></ul></div>",
  images: [
    { url: "/images/1-1.webp", altText: "Acme Baby Cap" },
    { url: "/images/1-2.webp", altText: "Acme Baby Capa" },
    { url: "/images/1-3.webp", altText: "Acme Baby Cap" },
  ],
  seo: { title: "Acme Baby Cap", description: "" },
  options: [
    {
      id: "1",
      name: "Color",
      values: ["Black", "Gray", "White", "Pink"],
    },
    {
      id: "2",
      name: "Size",
      values: ["S", "M", "L", "XL", "XXL"],
    },
  ],
  variants: [
    {
      id: "1",
      title: "",
      availableForSale: true,
      selectedOptions: [
        {
          name: "color",
          value: "Black",
        },
        {
          name: "size",
          value: "L",
        },
      ],
      price: { amount: "10", currencyCode: "USD" },
      compareAtPrice: { amount: "15", currencyCode: "USD" },
      quantityAvailable: 10,
    },
    {
      id: "2",
      title: "",
      availableForSale: true,
      selectedOptions: [
        {
          name: "color",
          value: "White",
        },
        {
          name: "size",
          value: "XL",
        },
      ],
      price: { amount: "10", currencyCode: "USD" },
      compareAtPrice: { amount: "15", currencyCode: "USD" },
      quantityAvailable: 3,
    },
    {
      id: "3",
      title: "",
      availableForSale: false,
      selectedOptions: [
        {
          name: "color",
          value: "Gray",
        },
        {
          name: "size",
          value: "L",
        },
      ],
      price: { amount: "10", currencyCode: "USD" },
      compareAtPrice: { amount: "15", currencyCode: "USD" },
      quantityAvailable: 0,
    },
    {
      id: "4",
      title: "",
      availableForSale: true,
      selectedOptions: [
        {
          name: "color",
          value: "Gray",
        },
        {
          name: "size",
          value: "XL",
        },
      ],
      price: { amount: "10", currencyCode: "USD" },
      quantityAvailable: 12,
    },
  ],
  compareAtPrice: "15",
  details: {
    fabric: "100% organic cotton canvas with a brushed interior.",
    care: "Machine wash cold with like colours. Do not tumble dry. Cool iron on reverse.",
    shippingReturns:
      "Free returns within 30 days. Economy shipping takes 5 to 8 business days; standard takes 3 to 4.",
    fit: "True to size. Model is 178 cm and wears size M.",
  },
  sizeGuide: {
    unit: "cm",
    columns: ["Chest", "Waist", "Length"],
    rows: [
      { size: "S", Chest: "96", Waist: "81", Length: "64" },
      { size: "M", Chest: "102", Waist: "87", Length: "66" },
      { size: "L", Chest: "108", Waist: "93", Length: "68" },
      { size: "XL", Chest: "114", Waist: "99", Length: "70" },
    ],
  },
  tags: ["bestseller"],
  salesRank: 1,
  updatedAt: "2024-05-01T00:00:00.000Z",
};

export const homepageItems: Product[] = [
  {
    id: "1",
    title: "Acme Drawstring T-Shirt",
    featuredImage: "/images/7.webp",
    handle: "Acme-Drawstring-TShirt",
    price: "20",
    compareAtPrice: "25",
    tags: ["new"],
    salesRank: 2,
    currencyCode: "USD",
    availableForSale: true,
    description: "",
    descriptionHtml: "",
    images: [],
    options: [],
    variants: [],
    updatedAt: "2024-05-01T00:00:00.000Z",
    seo: { title: "", description: "" },
  },
  {
    id: "2",
    title: "Acme Drawstring Bag",
    featuredImage: "/images/3.webp",
    handle: "Acme-Drawstring-Bag",
    price: "12",
    salesRank: 5,
    currencyCode: "USD",
    availableForSale: true,
    description: "",
    descriptionHtml: "",
    images: [],
    options: [],
    variants: [],
    tags: [],
    updatedAt: "2024-05-01T00:00:00.000Z",
    seo: { title: "", description: "" },
  },
  {
    id: "3",
    title: "Acme Cup",
    featuredImage: "/images/4.webp",
    handle: "Acme-Cup",
    price: "15",
    salesRank: 6,
    currencyCode: "USD",
    availableForSale: true,
    description: "",
    descriptionHtml: "",
    images: [],
    options: [],
    variants: [],
    tags: [],
    updatedAt: "2024-05-01T00:00:00.000Z",
    seo: { title: "", description: "" },
  },
];

export type FetchProductsOptions = {
  query?: string;
  sortKey?: SortFilterItem["sortKey"];
  reverse?: boolean;
};

/**
 * Returns searchable demo-catalog products, optionally filtered by a search
 * query and sorted. Resolves immediately — the previous implementation slept
 * for a hardcoded 3 seconds on every search/sitemap request.
 *
 * Uses `getAllProducts()` so search and collections include the featured
 * homepage items and the detailed product fixture too (not just the base
 * `products` array). Handles are de-duplicated by `getAllProducts`.
 *
 * `sortKey`: PRICE sorts by numeric price; CREATED_AT sorts by `updatedAt`.
 * `reverse` flips PRICE/CREATED_AT order; RELEVANCE and BEST_SELLING keep
 * catalog order. The exported catalog arrays are never mutated.
 */
export const fetchProducts = async (
  options: FetchProductsOptions = {}
): Promise<Product[]> => {
  const { query, sortKey, reverse } = options;
  let result = getAllProducts();

  if (query) {
    const needle = query.toLowerCase();
    result = result.filter((item) =>
      `${item.title} ${item.handle} ${item.description}`
        .toLowerCase()
        .includes(needle)
    );
  }

  if (sortKey === "PRICE") {
    result.sort(
      (a, b) => Number.parseFloat(a.price) - Number.parseFloat(b.price)
    );
  } else if (sortKey === "CREATED_AT") {
    result.sort(
      (a, b) =>
        new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime()
    );
  }
  // RELEVANCE / BEST_SELLING keep catalog order for the demo data.

  if (reverse && (sortKey === "PRICE" || sortKey === "CREATED_AT")) {
    result.reverse();
  }

  return result;
};

/** Every product reachable by URL, de-duplicated by handle. */
export const getAllProducts = (): Product[] => {
  const byHandle = new Map<string, Product>();
  for (const item of [product, ...products, ...homepageItems]) {
    if (!byHandle.has(item.handle)) byHandle.set(item.handle, item);
  }
  return [...byHandle.values()];
};

/**
 * Resolves a product by its URL handle. The detailed fixture wins for
 * its own handle; other catalog entries get a gallery image and a single
 * purchasable default variant synthesised when they declare none, so
 * every linked product page is actually buyable.
 */
export const getProductByHandle = (handle: string): Product | undefined => {
  if (product.handle === handle) return product;

  const found = [...homepageItems, ...products].find(
    (item) => item.handle === handle
  );
  if (!found) return undefined;

  return {
    ...found,
    images: found.images.length
      ? found.images
      : [{ url: found.featuredImage, altText: found.title }],
    variants: found.variants.length
      ? found.variants
      : [
          {
            id: `${found.handle}--default`,
            title: DEFAULT_OPTION,
            availableForSale: found.availableForSale,
            selectedOptions: [{ name: "Title", value: DEFAULT_OPTION }],
            price: { amount: found.price, currencyCode: found.currencyCode },
            ...(found.compareAtPrice
              ? {
                  compareAtPrice: {
                    amount: found.compareAtPrice,
                    currencyCode: found.currencyCode,
                  },
                }
              : {}),
            quantityAvailable: 25,
          },
        ],
  };
};
