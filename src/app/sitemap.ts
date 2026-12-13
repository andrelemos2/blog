import type { MetadataRoute } from "next";
import { BLOG_URL, getPublishedPosts, postUrl } from "@/lib/published-posts";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getPublishedPosts();
  const newest = posts.find((post) => post.publishedAt)?.publishedAt;

  return [
    {
      url: BLOG_URL,
      lastModified: newest ? new Date(newest) : undefined,
      changeFrequency: "weekly",
      priority: 1,
    },
    ...posts.map((post) => ({
      url: postUrl(post.slug),
      lastModified: post.publishedAt ? new Date(post.publishedAt) : undefined,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
