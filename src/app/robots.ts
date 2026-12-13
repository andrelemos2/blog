import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/blog/",
      disallow: ["/blog/admin/", "/blog/acesso/"],
    },
    sitemap: "https://andrelemos.io/blog/sitemap.xml",
  };
}
