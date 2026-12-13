import { getPublishedPosts } from "@/lib/published-posts";
import { buildRss } from "@/lib/rss";

export const dynamic = "force-static";

export async function GET() {
  const posts = await getPublishedPosts();
  return new Response(buildRss(posts), {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
    },
  });
}
