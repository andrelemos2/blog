import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import LetterPost from "@/components/LetterPost";
import LikeButton from "@/components/LikeButton";
import {
  getPublishedPost,
  getPublishedPosts,
  postDescription,
  postUrl,
  RSS_URL,
} from "@/lib/published-posts";

export const dynamic = "force-static";
export const dynamicParams = false;

export async function generateStaticParams() {
  const posts = await getPublishedPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedPost(slug);
  if (!post) {
    return {
      title: "Carta não encontrada",
      robots: { index: false, follow: false },
    };
  }

  const description = postDescription(post);
  const url = postUrl(post.slug);
  const fullTitle = `${post.title} · André Lemos`;

  return {
    title: post.title,
    description,
    authors: [{ name: post.authorName }],
    alternates: {
      canonical: url,
      types: {
        "application/rss+xml": RSS_URL,
      },
    },
    openGraph: {
      type: "article",
      title: fullTitle,
      description,
      url,
      locale: "pt_BR",
      siteName: "André Lemos",
      publishedTime: post.publishedAt ?? undefined,
      authors: [post.authorName],
    },
    twitter: {
      card: "summary",
      title: fullTitle,
      description,
    },
  };
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getPublishedPost(slug);
  if (!post) notFound();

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
      <div
        style={{
          marginTop: "var(--space-xl)",
          marginBottom: "var(--space-2xl)",
          display: "flex",
          justifyContent: "center",
        }}
      >
        <LikeButton postId={post.id} initialLikes={post.likes} />
      </div>
    </div>
  );
}
