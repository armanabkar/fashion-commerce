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
        "This website is built with Next.js Commerce, which is a ecommerce template for creating a headless Shopify storefront. ",
    },
    body: "<p>This website is built with Next.js Commerce, which is a ecommerce template for creating a headless Shopify storefront.</p><p>Support for real-world commerce features including:</p><ul><li>Out of stocks</li><li>Order history</li><li>Order status</li><li>Cross variant / option availability (aka. Amazon style)</li><li>Hidden products</li><li>Dynamically driven content and features via Shopify (ie. collections, menus, pages, etc.)</li><li>Seamless and secure checkout via Shopify Checkout</li><li>And more!</li></ul><p>This template also allows us to highlight newer Next.js features including:</p><ul><li>Next.js App Router</li><li>Optimized for SEO using Next.js's Metadata</li><li>React Server Components (RSCs) and Suspense</li><li>Server Actions for mutations</li><li>Edge runtime</li><li>New Next.js 13 fetching and caching paradigms</li><li>Dynamic OG images</li><li>Styling with Tailwind CSS</li><li>Automatic light/dark mode based on system settings</li><li>And more!</li></ul>",
    bodySummary:
      "This website is built with Next.js Commerce, which is a ecommerce template for creating a headless Shopify storefront. ",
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
        "This website is built with Next.js Commerce, which is a ecommerce template for creating a headless Shopify storefront. ",
    },
    body: "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Nam libero justo laoreet sit amet cursus sit. Dictumst quisque sagittis purus sit amet volutpat consequat. Egestas diam in arcu cursus euismod. Sed faucibus turpis in eu mi bibendum. Consectetur libero id faucibus nisl. Quisque id diam vel quam elementum. Eros donec ac odio tempor orci dapibus ultrices. Turpis tincidunt id aliquet risus. Pellentesque eu tincidunt tortor aliquam nulla facilisi cras fermentum odio.",
    bodySummary:
      "This website is built with Next.js Commerce, which is a ecommerce template for creating a headless Shopify storefront. ",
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
        "This website is built with Next.js Commerce, which is a ecommerce template for creating a headless Shopify storefront. ",
    },
    body: "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Nam libero justo laoreet sit amet cursus sit. Dictumst quisque sagittis purus sit amet volutpat consequat. Egestas diam in arcu cursus euismod. Sed faucibus turpis in eu mi bibendum. Consectetur libero id faucibus nisl. Quisque id diam vel quam elementum. Eros donec ac odio tempor orci dapibus ultrices. Turpis tincidunt id aliquet risus. Pellentesque eu tincidunt tortor aliquam nulla facilisi cras fermentum odio.",
    bodySummary:
      "This website is built with Next.js Commerce, which is a ecommerce template for creating a headless Shopify storefront. ",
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
        "This website is built with Next.js Commerce, which is a ecommerce template for creating a headless Shopify storefront. ",
    },
    body: "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Nam libero justo laoreet sit amet cursus sit. Dictumst quisque sagittis purus sit amet volutpat consequat. Egestas diam in arcu cursus euismod. Sed faucibus turpis in eu mi bibendum. Consectetur libero id faucibus nisl. Quisque id diam vel quam elementum. Eros donec ac odio tempor orci dapibus ultrices. Turpis tincidunt id aliquet risus. Pellentesque eu tincidunt tortor aliquam nulla facilisi cras fermentum odio.",
    bodySummary:
      "This website is built with Next.js Commerce, which is a ecommerce template for creating a headless Shopify storefront. ",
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
        "This website is built with Next.js Commerce, which is a ecommerce template for creating a headless Shopify storefront. ",
    },
    body: "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Nam libero justo laoreet sit amet cursus sit. Dictumst quisque sagittis purus sit amet volutpat consequat. Egestas diam in arcu cursus euismod. Sed faucibus turpis in eu mi bibendum. Consectetur libero id faucibus nisl. Quisque id diam vel quam elementum. Eros donec ac odio tempor orci dapibus ultrices. Turpis tincidunt id aliquet risus. Pellentesque eu tincidunt tortor aliquam nulla facilisi cras fermentum odio.",
    bodySummary:
      "This website is built with Next.js Commerce, which is a ecommerce template for creating a headless Shopify storefront. ",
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
    },
    {
      id: "3",
      title: "",
      availableForSale: true,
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
    },
  ],
  tags: [],
  updatedAt: "2024-05-01T00:00:00.000Z",
};

export const homepageItems: Product[] = [
  {
    id: "1",
    title: "Acme Drawstring T-Shirt",
    featuredImage: "/images/7.webp",
    handle: "Acme-Drawstring-TShirt",
    price: "20",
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
    title: "Acme Drawstring Bag",
    featuredImage: "/images/3.webp",
    handle: "Acme-Drawstring-Bag",
    price: "12",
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
 * Returns demo-catalog products, optionally filtered by a search query
 * and sorted. Resolves immediately — the previous implementation slept
 * for a hardcoded 3 seconds on every search/sitemap request.
 *
 * `sortKey`: PRICE sorts by numeric price; CREATED_AT sorts by `updatedAt`.
 * `reverse` flips PRICE/CREATED_AT order; RELEVANCE and BEST_SELLING keep
 * catalog order. The exported `products` array is never mutated.
 */
export const fetchProducts = async (
  options: FetchProductsOptions = {}
): Promise<Product[]> => {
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
          },
        ],
  };
};
