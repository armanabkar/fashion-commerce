import { baseUrl } from "@/lib/utils";
import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        disallow: ["/checkout"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
