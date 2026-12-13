import type { Metadata } from "next";
import { BLOG_URL, getPublishedPosts, RSS_URL } from "@/lib/published-posts";
import PostCard from "@/components/PostCard";

export const dynamic = "force-static";

export const metadata: Metadata = {
  alternates: {
    canonical: BLOG_URL,
    types: {
      "application/rss+xml": RSS_URL,
    },
  },
};

export default async function HomePage() {
  const posts = await getPublishedPosts();

  return (
    <>
      <header className="page-hero">
        <h1 className="page-hero__title">✉ Cartas</h1>
        <p className="page-hero__sub">
          Pensamentos, ideias e histórias — escritos como cartas.
        </p>
      </header>

      <section className="container" aria-label="Lista de posts">
        {posts.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state__icon">📭</div>
            <h2 className="empty-state__title">Nenhuma carta ainda</h2>
            <p>Em breve haverá cartas por aqui. Volte logo!</p>
          </div>
        ) : (
          <div className="envelope-grid" role="list">
            {posts.map((post) => (
              <div
                key={post.id}
                role="listitem"
                style={{ width: "100%", display: "flex", justifyContent: "center" }}
              >
                <PostCard post={post} />
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
