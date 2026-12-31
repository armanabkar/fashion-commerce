import { getAllProducts, getPages } from "@/lib/data";
import { baseUrl } from "@/lib/utils";
import type { MetadataRoute } from "next";

const validLastModified = (value: string): Date => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? new Date(0) : date;
};

/**
 * Sitemap for the storefront: the home route, every static info page and
 * one entry per product (de-duplicated by handle via getAllProducts).
 *
 * Uses the newest catalog `updatedAt` instead of `new Date()` so the
 * value is stable while prerendering under Cache Components.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, pages] = await Promise.all([getAllProducts(), getPages()]);
  const newest = [...products, ...pages]
    .map((item) => validLastModified(item.updatedAt).getTime())
    .reduce((latest, time) => Math.max(latest, time), 0);
  const lastModified = new Date(newest);

  const routes = [
    {
      url: baseUrl,
      lastModified,
    },
  ];

  const pageRoutes = pages.map((page) => ({
    url: `${baseUrl}/${page.path}`,
    lastModified: validLastModified(page.updatedAt),
  }));

  const productRoutes = products.map((product) => ({
    url: `${baseUrl}/product/${product.handle}`,
    lastModified: validLastModified(product.updatedAt),
  }));

  return [...routes, ...pageRoutes, ...productRoutes];
}
