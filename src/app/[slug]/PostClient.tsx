"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getPostBySlug, Post } from "@/lib/posts";
import LetterPost from "@/components/LetterPost";
import LikeButton from "@/components/LikeButton";
import Link from "next/link";

export default function PostPage() {
  const params = useParams();
  let slug = params?.slug as string;
  if (slug === "_placeholder" && typeof window !== "undefined") {
    const segments = window.location.pathname.split('/').filter(Boolean);
    slug = segments[segments.length - 1];
  }
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    getPostBySlug(slug, true) // Require published
      .then((p) => {
        if (!p || p.status !== "published") {
          setNotFound(true);
        } else {
          setPost(p);
          document.title = `${p.title} · André Lemos`;
        }
      })
      .catch((err) => {
        console.error("Error fetching post:", err);
        setNotFound(true);
      })
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="container container--narrow">
        <div className="spinner" role="status" aria-label="Carregando post" />
      </div>
    );
  }

  if (notFound || !post) {
    return (
      <div className="container container--narrow">
        <div className="empty-state">
          <div className="empty-state__icon">📭</div>
          <h1 className="empty-state__title">Carta não encontrada</h1>
          <p className="mt-lg">
            <Link href="/" className="btn btn-ghost">
              ← Voltar às cartas
            </Link>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container container--narrow">
      <nav aria-label="Breadcrumb" style={{ padding: "var(--space-md) 0" }}>
        <Link
          href="/"
          style={{
            color: "var(--ink-light)",
            fontSize: "var(--font-size-sm)",
            textDecoration: "none",
          }}
        >
          ← Todas as cartas
        </Link>
      </nav>
      <LetterPost post={post} />
      <div style={{ marginTop: "var(--space-xl)", marginBottom: "var(--space-2xl)", display: "flex", justifyContent: "center" }}>
        <LikeButton postId={post.id} initialLikes={post.likes || 0} />
      </div>
    </div>
  );
}
