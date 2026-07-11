"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createPost } from "@/lib/posts";
import { slugify, downloadPostAsMarkdown, ParsedMarkdown } from "@/lib/utils";
import { useAuth } from "@/lib/auth";
import AdminGuard from "@/components/AdminGuard";
import MarkdownEditor from "@/components/MarkdownEditor";
import MarkdownUpload from "@/components/MarkdownUpload";


export default function NovoPostPage() {
  const router = useRouter();
  const { user } = useAuth();

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [status, setStatus] = useState<"draft" | "published">("draft");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 4000);
  };

  /** Populate the form fields from an imported .md file */
  const handleImport = (parsed: ParsedMarkdown) => {
    if (parsed.title)   setTitle(parsed.title);
    if (parsed.slug)    setSlug(parsed.slug);
    if (parsed.excerpt) setExcerpt(parsed.excerpt);
    if (parsed.body)    setContent(parsed.body);
    if (parsed.status)  setStatus(parsed.status);
    showToast(parsed.hasFrontmatter
      ? `✅ "${parsed.title || "arquivo"}" importado com sucesso!`
      : "✅ Conteúdo importado! Preencha o título e o slug."
    );
  };

  const handleTitleChange = (val: string) => {
    setTitle(val);
    setSlug(slugify(val));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!title.trim() || !content.trim()) {
      setError("Título e conteúdo são obrigatórios.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const finalSlug = slug || slugify(title);
      await createPost({
        title: title.trim(),
        slug: finalSlug,
        excerpt: excerpt.trim(),
        content: content.trim(),
        status,
        authorId: user.uid,
        authorName: user.displayName ?? "André Lemos",
      });

      // ── Generate .md file when saving as draft ──────────────────────────
      if (status === "draft") {
        downloadPostAsMarkdown({
          title: title.trim(),
          slug: finalSlug,
          excerpt: excerpt.trim(),
          content: content.trim(),
          status: "draft",
          authorName: user.displayName ?? "André Lemos",
        });
        showToast(`📄 Arquivo "${finalSlug}_${new Date().toISOString().slice(0,10)}.md" baixado!`);
        // Give toast a moment to show before navigating
        await new Promise((r) => setTimeout(r, 1200));
      }

      router.push("/admin");
    } catch (err) {
      console.error(err);
      setError("Erro ao salvar. Tente novamente.");
      setSaving(false);
    }
  };

  return (
    <AdminGuard>
      <div className="container" style={{ padding: "var(--space-xl) var(--space-lg)" }}>
        {/* Toast notification */}
        {toast && (
          <div
            role="status"
            aria-live="polite"
            style={{
              position: "fixed",
              bottom: "var(--space-lg)",
              right: "var(--space-lg)",
              background: "var(--ink)",
              color: "var(--paper)",
              padding: "var(--space-sm) var(--space-lg)",
              borderRadius: "var(--border-radius)",
              boxShadow: "var(--shadow-md)",
              fontSize: "var(--font-size-sm)",
              zIndex: 500,
              animation: "fadeInUp 0.3s ease",
            }}
          >
            {toast}
          </div>
        )}
        <div style={{ marginBottom: "var(--space-xl)" }}>
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", flexWrap: "wrap", gap: "var(--space-sm)" }}>
            <div>
              <a href="/blog/admin" className="text-muted text-sm" style={{ textDecoration: "none" }}>
                ← Voltar ao painel
              </a>
              <h1 style={{ fontSize: "var(--font-size-2xl)", marginTop: "var(--space-sm)" }}>
                Nova carta
              </h1>
            </div>
            {/* Compact upload button in the header */}
            <MarkdownUpload compact onImport={handleImport} />
          </div>
        </div>

        {/* Full drag-and-drop upload zone — shown when form is empty */}
        {!title && !content && (
          <div style={{ marginBottom: "var(--space-xl)" }}>
            <MarkdownUpload onImport={handleImport} />
            <p style={{ textAlign: "center", color: "var(--ink-light)", fontSize: "var(--font-size-sm)", marginTop: "var(--space-sm)" }}>
              ou escreva do zero abaixo ↓
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          {error && (
            <div
              role="alert"
              style={{
                background: "#fdf0f0",
                border: "1px solid #e0b0b0",
                borderRadius: "2px",
                padding: "var(--space-md)",
                marginBottom: "var(--space-lg)",
                color: "#b94040",
                fontSize: "var(--font-size-sm)",
              }}
            >
              {error}
            </div>
          )}

          <div className="form-grid-2" style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "var(--space-lg)",
          }}>
            <div className="form-group">
              <label className="form-label" htmlFor="post-title">Título *</label>
              <input
                id="post-title"
                className="form-input"
                type="text"
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="Minha primeira carta..."
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="post-slug">Slug (URL)</label>
              <input
                id="post-slug"
                className="form-input"
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="minha-primeira-carta"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="post-excerpt">Resumo (exibido na listagem)</label>
            <input
              id="post-excerpt"
              className="form-input"
              type="text"
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="Uma frase que resume a carta..."
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="editor-content">Conteúdo * (Markdown)</label>
            <MarkdownEditor value={content} onChange={setContent} />
          </div>

          <div
            className="form-footer"
            style={{
              display: "flex",
              gap: "var(--space-md)",
              alignItems: "center",
              justifyContent: "flex-end",
              paddingTop: "var(--space-lg)",
              borderTop: "1px solid var(--line)",
            }}
          >
            <label style={{ display: "flex", alignItems: "center", gap: "var(--space-sm)", cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={status === "published"}
                onChange={(e) => setStatus(e.target.checked ? "published" : "draft")}
                style={{ accentColor: "var(--accent)" }}
              />
              <span className="text-sm">Publicar imediatamente</span>
            </label>

            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => router.push("/admin")}
              disabled={saving}
            >
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "Salvando..." : status === "published" ? "Publicar carta" : "Salvar rascunho"}
            </button>
          </div>
        </form>
      </div>
    </AdminGuard>
  );
}
