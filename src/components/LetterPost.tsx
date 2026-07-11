import { Post } from "@/lib/posts";
import { formatDate, renderMarkdown } from "@/lib/utils";
import Signature from "./Signature";

interface LetterPostProps {
  post: Post;
}

export default function LetterPost({ post }: LetterPostProps) {
  const date = formatDate(post.publishedAt ?? post.createdAt);
  const html = renderMarkdown(post.content);

  return (
    <article className="letter letter--lined" aria-label={`Post: ${post.title}`}>
      {/* Header */}
      <header className="letter__header">
        <p className="letter__location">São Paulo, Brasil</p>
        <time className="letter__date" dateTime={String(post.publishedAt)}>
          {date}
        </time>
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
