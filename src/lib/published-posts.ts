/**
 * Cartas publicadas, lidas na hora do build pela API REST do Firestore.
 *
 * A consulta filtra `status == published`. As regras do Firestore permitem
 * essa leitura anônima, então o build não precisa de API key nem de conta
 * de serviço. Um GET da coleção inteira continua negado, porque incluiria
 * rascunhos.
 *
 * Project ID: NEXT_PUBLIC_FIREBASE_PROJECT_ID, ou `andrelemos-blog`.
 */

export interface PublishedPost {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  authorName: string;
  publishedAt: string | null;
  likes: number;
}

export const SITE_ORIGIN = "https://andrelemos.io";
export const BLOG_URL = `${SITE_ORIGIN}/blog/`;
export const RSS_URL = `${SITE_ORIGIN}/blog/rss.xml`;

const PROJECT_ID =
  process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "andrelemos-blog";

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const PUBLISHED_QUERY = {
  structuredQuery: {
    from: [{ collectionId: "posts" }],
    where: {
      fieldFilter: {
        field: { fieldPath: "status" },
        op: "EQUAL",
        value: { stringValue: "published" },
      },
    },
    orderBy: [
      {
        field: { fieldPath: "publishedAt" },
        direction: "DESCENDING",
      },
    ],
  },
};

type FirestoreValue = {
  stringValue?: string;
  timestampValue?: string;
  integerValue?: string;
  doubleValue?: number;
};

type FirestoreRow = {
  document?: {
    name?: string;
    fields?: Record<string, FirestoreValue>;
  };
};

let pending: Promise<PublishedPost[]> | null = null;

export function postUrl(slug: string): string {
  return `${SITE_ORIGIN}/blog/${slug}/`;
}

export function postDescription(post: Pick<PublishedPost, "excerpt" | "content">): string {
  const raw = post.excerpt.trim() || post.content;
  const plain = raw
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[#>*_`[\]()]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (plain.length <= 160) return plain;
  const cut = plain.slice(0, 157);
  const lastSpace = cut.lastIndexOf(" ");
  const base = lastSpace > 80 ? cut.slice(0, lastSpace) : cut;
  return `${base.trimEnd()}...`;
}

export function getPublishedPosts(): Promise<PublishedPost[]> {
  if (!pending) {
    pending = fetchPublishedPosts().catch((error: unknown) => {
      pending = null;
      throw error;
    });
  }
  return pending;
}

export async function getPublishedPost(slug: string): Promise<PublishedPost | null> {
  const posts = await getPublishedPosts();
  return posts.find((post) => post.slug === slug) ?? null;
}

async function fetchPublishedPosts(): Promise<PublishedPost[]> {
  const url =
    `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}` +
    "/databases/%28default%29/documents:runQuery";

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(PUBLISHED_QUERY),
    cache: "force-cache",
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(
      `Não foi possível ler as cartas publicadas no Firestore (HTTP ${response.status}). ${detail.slice(0, 300)}`
    );
  }

  const rows = (await response.json()) as FirestoreRow[];
  const posts: PublishedPost[] = [];
  const seen = new Set<string>();

  for (const row of rows) {
    const fields = row.document?.fields;
    if (!fields) continue;
    if (fields.status?.stringValue !== "published") continue;

    const slug = fields.slug?.stringValue?.trim() ?? "";
    const title = fields.title?.stringValue?.trim() ?? "";
    if (!slug || !title) {
      throw new Error("Carta publicada sem título ou slug. Corrija no admin antes do build.");
    }
    if (!SLUG_RE.test(slug)) {
      throw new Error(
        `Slug inválido para página estática: "${slug}". Use apenas letras minúsculas, números e hífens.`
      );
    }
    if (seen.has(slug)) {
      throw new Error(`Slug duplicado entre cartas publicadas: "${slug}".`);
    }
    seen.add(slug);

    const name = row.document?.name ?? "";
    const id = name.split("/").pop() || slug;
    const likesValue = fields.likes;
    const likes = likesValue?.integerValue
      ? Number(likesValue.integerValue)
      : likesValue?.doubleValue ?? 0;

    posts.push({
      id,
      title,
      slug,
      content: fields.content?.stringValue ?? "",
      excerpt: fields.excerpt?.stringValue ?? "",
      authorName: fields.authorName?.stringValue?.trim() || "André Lemos",
      publishedAt: fields.publishedAt?.timestampValue ?? null,
      likes: Number.isFinite(likes) ? likes : 0,
    });
  }

  console.log(`Cartas publicadas incluídas no build: ${posts.length}`);
  return posts;
}
