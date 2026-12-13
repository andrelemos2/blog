import {
  BLOG_URL,
  postDescription,
  postUrl,
  type PublishedPost,
} from "./published-posts";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function buildRss(posts: PublishedPost[]): string {
  const newest = posts.find((post) => post.publishedAt)?.publishedAt;
  const lastBuild = newest ? new Date(newest).toUTCString() : new Date().toUTCString();

  const items = posts
    .map((post) => {
      const url = postUrl(post.slug);
      const pubDate = post.publishedAt
        ? new Date(post.publishedAt).toUTCString()
        : lastBuild;
      return [
        "    <item>",
        `      <title>${escapeXml(post.title)}</title>`,
        `      <link>${escapeXml(url)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(url)}</guid>`,
        `      <pubDate>${pubDate}</pubDate>`,
        `      <description>${escapeXml(postDescription(post))}</description>`,
        "    </item>",
      ].join("\n");
    })
    .join("\n");

  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<rss version="2.0">`,
    `  <channel>`,
    `    <title>Cartas · André Lemos</title>`,
    `    <link>${BLOG_URL}</link>`,
    `    <description>Cartas sobre tecnologia, ideias e o dia a dia. Por André Lemos.</description>`,
    `    <language>pt-BR</language>`,
    `    <lastBuildDate>${lastBuild}</lastBuildDate>`,
    items,
    `  </channel>`,
    `</rss>`,
    "",
  ].join("\n");
}
