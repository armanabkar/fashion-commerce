import { describe, it, expect } from "vitest";
import sitemap from "@/app/sitemap";
import robots from "@/app/robots";
import { getAllProducts, pages } from "@/lib/demo-data";
import { baseUrl } from "@/lib/utils";

describe("sitemap", () => {
  it("includes the home page, info pages and every product", async () => {
    const entries = await sitemap();
    const urls = entries.map((entry) => entry.url);

    expect(urls).toContain(baseUrl);
    for (const page of pages) {
      expect(urls).toContain(`${baseUrl}/${page.path}`);
    }
    for (const product of getAllProducts()) {
      expect(urls).toContain(`${baseUrl}/product/${product.handle}`);
    }
    expect(entries).toHaveLength(1 + pages.length + getAllProducts().length);
  });

  it("uses valid, de-duplicated lastModified dates", async () => {
    const entries = await sitemap();
    const seen = new Set<string>();

    for (const entry of entries) {
      expect(entry.lastModified).toBeInstanceOf(Date);
      if (entry.lastModified instanceof Date) {
        expect(Number.isNaN(entry.lastModified.getTime())).toBe(false);
      }
      expect(seen.has(entry.url)).toBe(false);
      seen.add(entry.url);
    }
  });
});

describe("robots", () => {
  it("disallows checkout and points to the sitemap", () => {
    const result = robots();

    expect(result.rules).toEqual([{ userAgent: "*", disallow: ["/checkout"] }]);
    expect(result.sitemap).toBe(`${baseUrl}/sitemap.xml`);
  });
});
