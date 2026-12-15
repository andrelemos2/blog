import Link from "next/link";
import { formatDate, toISODateTime, type DateInput } from "@/lib/utils";

interface PostCardProps {
  post: {
    id: string;
    title: string;
    slug: string;
    excerpt: string;
    publishedAt: DateInput;
    createdAt?: DateInput;
  };
}

export default function PostCard({ post }: PostCardProps) {
  const date = formatDate(post.publishedAt ?? post.createdAt);
  const iso = toISODateTime(post.publishedAt ?? post.createdAt);

  return (
    <Link href={`/${post.slug}`} className="envelope-card scroll-reveal">
      <div className="envelope-card__stamp" aria-hidden="true">SELO</div>
      
      <div className="envelope-card__address">
        <div className="envelope-card__recipient">Para: Querido leitor,</div>
        <h2 className="envelope-card__title">{post.title}</h2>
        {post.excerpt && (
          <p className="envelope-card__excerpt">{post.excerpt}</p>
        )}
        <time className="envelope-card__date" dateTime={iso}>
          Postado em: {date}
        </time>
      </div>

      <div className="envelope-card__zip" aria-hidden="true">
        <div className="envelope-card__zip-box">X</div>
        <div className="envelope-card__zip-box">X</div>
        <div className="envelope-card__zip-box">X</div>
        <div className="envelope-card__zip-box">X</div>
        <div className="envelope-card__zip-box">X</div>
        <div style={{ alignSelf: 'center', margin: '0 4px', color: 'var(--ink-light)', opacity: 0.5 }}>-</div>
        <div className="envelope-card__zip-box">X</div>
        <div className="envelope-card__zip-box">X</div>
      </div>
    </Link>
  );
}
