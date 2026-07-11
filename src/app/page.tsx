"use client";
import { useEffect, useState } from "react";
import { getPosts, Post } from "@/lib/posts";
import PostCard from "@/components/PostCard";

export default function HomePage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPosts("published")
      .then(setPosts)
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      {/* Hero */}
      <header className="page-hero">
        <h1 className="page-hero__title">✉ Cartas</h1>
        <p className="page-hero__sub">
          Pensamentos, ideias e histórias — escritos como cartas.
        </p>
      </header>

      {/* Posts */}
      <section
        className="container"
        aria-label="Lista de posts"
        aria-busy={loading}
      >
        {loading ? (
          <div className="spinner" role="status" aria-label="Carregando posts" />
        ) : posts.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state__icon">📭</div>
            <h2 className="empty-state__title">Nenhuma carta ainda</h2>
            <p>Em breve haverá cartas por aqui. Volte logo!</p>
          </div>
        ) : (
          <div className="envelope-grid" role="list">
            {posts.map((post) => (
              <div key={post.id} role="listitem" style={{ width: "100%", display: "flex", justifyContent: "center" }}>
                <PostCard post={post} />
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
