import { formatDate, renderMarkdown, toISODateTime, type DateInput } from "@/lib/utils";
import Signature from "./Signature";

interface LetterPostProps {
  post: {
    title: string;
    content: string;
    publishedAt: DateInput;
    createdAt?: DateInput;
  };
}

export default function LetterPost({ post }: LetterPostProps) {
  const date = formatDate(post.publishedAt ?? post.createdAt);
  const iso = toISODateTime(post.publishedAt ?? post.createdAt);
  const html = renderMarkdown(post.content);
  
  // Calculate reading time
  const words = post.content.trim().split(/\s+/).length;
  const readingTime = Math.ceil(words / 200);

  return (
    <article className="letter letter--lined" aria-label={`Post: ${post.title}`}>
      {/* Header */}
      <header className="letter__header">
        <p className="letter__location">São Paulo, Brasil</p>
        <time className="letter__date" dateTime={iso}>
          {date}
        </time>
        <p className="letter__reading-time" style={{ color: "var(--ink-light)", fontSize: "var(--font-size-sm)", marginTop: "var(--space-xs)" }}>
          {readingTime} min de leitura
        </p>
        <h1 className="letter__title scroll-reveal">{post.title}</h1>
        <p className="letter__salutation">Querido leitor,</p>
      </header>

      {/* Body */}
      <section
        className="letter__body scroll-reveal"
        dangerouslySetInnerHTML={{ __html: html }}
      />

      {/* Closing */}
      <footer className="letter__closing scroll-reveal">
        <p className="letter__closing-words">Com carinho,</p>
        <Signature name="André Lemos" />
      </footer>
    </article>
  );
}
