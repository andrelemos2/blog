export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export type DateInput = { toDate: () => Date } | Date | string | null | undefined;

const POST_TIME_ZONE = "America/Sao_Paulo";

function toDate(timestamp: DateInput): Date | null {
  if (!timestamp) return null;
  const date =
    typeof timestamp === "string"
      ? new Date(timestamp)
      : timestamp instanceof Date
        ? timestamp
        : timestamp.toDate();
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDate(timestamp: DateInput, locale = "pt-BR"): string {
  const date = toDate(timestamp);
  if (!date) return "";
  return date.toLocaleDateString(locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: POST_TIME_ZONE,
  });
}

export function toISODateTime(timestamp: DateInput): string | undefined {
  return toDate(timestamp)?.toISOString();
}

export function formatDateShort(
  timestamp: { toDate: () => Date } | Date | null | undefined
): string {
  if (!timestamp) return "";
  const date =
    timestamp instanceof Date ? timestamp : (timestamp as { toDate: () => Date }).toDate();
  return date.toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" });
}

/** Returns ISO date string (YYYY-MM-DD) from Firestore timestamp, Date, or undefined */
export function formatDateISO(
  timestamp: { toDate: () => Date } | Date | null | undefined
): string {
  if (!timestamp) return new Date().toISOString().slice(0, 10);
  const date =
    timestamp instanceof Date ? timestamp : (timestamp as { toDate: () => Date }).toDate();
  return date.toISOString().slice(0, 10);
}

// ─── Sanitised Markdown renderer ──────────────────────────────────────────────
// Uses DOMPurify allowlist to strip arbitrary HTML, event handlers and
// dangerous link protocols. Only known-safe tags/attributes survive.
import DOMPurify from "isomorphic-dompurify";

const SAFE_TAGS = [
  "h1","h2","h3","h4","p","br","strong","em","code","pre",
  "blockquote","ul","ol","li","a","hr","img",
];
const SAFE_ATTRS = ["href","src","alt","title","class","id"];

/** Transforms plain markdown to sanitised HTML. */
export function renderMarkdown(md: string): string {
  const escapeHtml = (s: string) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  // inline marks, applied to text that is already escaped
  const inline = (s: string) =>
    s
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.+?)\*/g, "<em>$1</em>")
      .replace(/`(.+?)`/g, "<code>$1</code>")
      // links — only allow https/http/mailto
      .replace(/\[(.+?)\]\((.+?)\)/g, (_, text, href) => {
        const safe = /^(https?:|mailto:)/i.test(href.trim()) ? href.trim() : "#";
        return `<a href="${safe}" rel="noopener noreferrer">${text}</a>`;
      });

  // fenced code blocks leave the text first, so nothing inside them is formatted
  const codeBlocks: string[] = [];
  const source = md
    .replace(/\r\n/g, "\n")
    .replace(/^```[^\n]*\n([\s\S]*?)\n```[ \t]*$/gm, (_, code: string) => {
      codeBlocks.push(`<pre><code>${escapeHtml(code)}</code></pre>`);
      return `\u0000${codeBlocks.length - 1}\u0000`;
    });

  const out: string[] = [];
  let para: string[] = [];
  let quote: string[] = [];
  let list: { tag: "ul" | "ol"; items: string[] } | null = null;

  const flushPara = () => {
    if (para.length) out.push(`<p>${inline(escapeHtml(para.join("\n")))}</p>`);
    para = [];
  };
  const flushQuote = () => {
    if (quote.length) {
      out.push(
        `<blockquote>${quote.map((l) => inline(escapeHtml(l))).join("<br />")}</blockquote>`
      );
    }
    quote = [];
  };
  const flushList = () => {
    if (list) {
      const items = list.items.map((i) => `<li>${inline(escapeHtml(i))}</li>`).join("");
      out.push(`<${list.tag}>${items}</${list.tag}>`);
    }
    list = null;
  };
  const flushAll = () => {
    flushPara();
    flushQuote();
    flushList();
  };
  const addItem = (tag: "ul" | "ol", text: string) => {
    flushPara();
    flushQuote();
    if (!list || list.tag !== tag) {
      flushList();
      list = { tag, items: [] };
    }
    list.items.push(text);
  };

  for (const raw of source.split("\n")) {
    const line = raw.trimEnd();
    let m: RegExpExecArray | null;

    if (line.trim() === "") {
      // a blank line ends a paragraph or a quote; a list goes on if the next block is another item
      flushPara();
      flushQuote();
    } else if ((m = /^\u0000(\d+)\u0000$/.exec(line))) {
      flushAll();
      out.push(codeBlocks[Number(m[1])]);
    } else if ((m = /^(#{1,3}) (.+)$/.exec(line))) {
      flushAll();
      out.push(`<h${m[1].length}>${inline(escapeHtml(m[2]))}</h${m[1].length}>`);
    } else if (/^---+$/.test(line)) {
      flushAll();
      out.push("<hr />");
    } else if ((m = /^> ?(.*)$/.exec(line))) {
      flushPara();
      flushList();
      quote.push(m[1]);
    } else if ((m = /^[-*] (.+)$/.exec(line))) {
      addItem("ul", m[1]);
    } else if ((m = /^\d+[.)] (.+)$/.exec(line))) {
      addItem("ol", m[1]);
    } else {
      flushQuote();
      flushList();
      para.push(line);
    }
  }
  flushAll();

  const rawHtml = out.join("\n");

  // --- DOMPurify allowlist strip ---
  return DOMPurify.sanitize(rawHtml, {
    ALLOWED_TAGS: SAFE_TAGS,
    ALLOWED_ATTR: SAFE_ATTRS,
    ALLOW_DATA_ATTR: false,
    FORBID_TAGS: ["script","style","iframe","object","embed","form","input","textarea"],
    FORBID_ATTR: ["onerror","onclick","onload","onmouseover","onfocus","onblur"],
  });
}


/**
 * Generates a Markdown file with YAML frontmatter for a post
 * and triggers a browser download.
 *
 * File format:
 * ---
 * title: "My Post"
 * slug: "my-post"
 * date: "2024-01-15"
 * status: draft
 * excerpt: "A short summary"
 * author: "André Lemos"
 * ---
 *
 * Post content here...
 */
export function downloadPostAsMarkdown(post: {
  title: string;
  slug: string;
  excerpt?: string;
  content: string;
  status: string;
  authorName?: string;
  createdAt?: { toDate: () => Date } | Date | null;
  publishedAt?: { toDate: () => Date } | Date | null;
}): void {
  const date = formatDateISO(post.publishedAt ?? post.createdAt ?? null);

  // Escape YAML strings (wrap in quotes if they contain special chars)
  const yamlStr = (s: string) =>
    s.includes(":") || s.includes('"') || s.includes("'") || s.includes("#")
      ? `"${s.replace(/"/g, '\\"')}"`
      : s;

  const frontmatter = [
    "---",
    `title: ${yamlStr(post.title)}`,
    `slug: ${post.slug}`,
    `date: "${date}"`,
    `status: ${post.status}`,
    post.excerpt ? `excerpt: ${yamlStr(post.excerpt)}` : null,
    `author: ${yamlStr(post.authorName ?? "André Lemos")}`,
    "---",
    "",
  ]
    .filter((line) => line !== null)
    .join("\n");

  const fileContent = frontmatter + post.content;
  const fileName = `${post.slug || "rascunho"}_${date}.md`;

  // Create a Blob and trigger download
  const blob = new Blob([fileContent], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();

  // Cleanup
  requestAnimationFrame(() => {
    URL.revokeObjectURL(url);
    document.body.removeChild(a);
  });
}

/**
 * Parses a Markdown file string with YAML frontmatter.
 * Returns extracted fields + the body content.
 *
 * Handles both quoted and unquoted YAML values, e.g.:
 *   title: "My Post: A Story"
 *   title: My Post
 */
export interface ParsedMarkdown {
  title: string;
  slug: string;
  excerpt: string;
  status: "draft" | "published";
  author: string;
  date: string;
  body: string;
  /** true if frontmatter was found and parsed */
  hasFrontmatter: boolean;
}

export function parseMarkdownFile(rawContent: string): ParsedMarkdown {
  const frontmatterRegex = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/;
  const match = rawContent.match(frontmatterRegex);

  /** Extract a YAML field value — strips surrounding quotes */
  const getValue = (yaml: string, key: string): string => {
    const regex = new RegExp(`^${key}:\\s*(.+)$`, "m");
    const m = yaml.match(regex);
    if (!m) return "";
    return m[1].trim().replace(/^["']|["']$/g, "").trim();
  };

  if (!match) {
    // No frontmatter — treat the whole file as body content
    return {
      title: "",
      slug: "",
      excerpt: "",
      status: "draft",
      author: "",
      date: "",
      body: rawContent.trim(),
      hasFrontmatter: false,
    };
  }

  const yaml = match[1];
  const body = match[2].trim();
  const rawStatus = getValue(yaml, "status");

  return {
    title:   getValue(yaml, "title"),
    slug:    getValue(yaml, "slug"),
    excerpt: getValue(yaml, "excerpt"),
    author:  getValue(yaml, "author"),
    date:    getValue(yaml, "date"),
    status:  rawStatus === "published" ? "published" : "draft",
    body,
    hasFrontmatter: true,
  };
}
