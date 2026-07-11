"use client";
import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { getPostById, updatePost, Post } from "@/lib/posts";
import { slugify, downloadPostAsMarkdown, ParsedMarkdown } from "@/lib/utils";
import { useAuth } from "@/lib/auth";
import AdminGuard from "@/components/AdminGuard";
import MarkdownEditor from "@/components/MarkdownEditor";
import MarkdownUpload from "@/components/MarkdownUpload";



export default function EditarPostPage() {
  const router = useRouter();
  const params = useParams();
  let id = params?.id as string;
  if (id === "_placeholder" && typeof window !== "undefined") {
    const match = window.location.pathname.match(/\/admin\/([^\/]+)\/editar/);
    if (match && match[1]) {
      id = match[1];
    }
  }
  const { user } = useAuth();

  const [post, setPost] = useState<Post | null>(null);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [status, setStatus] = useState<"draft" | "published">("draft");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 4000);
  };

  /** Overwrite form fields from an uploaded .md file */
  const handleImport = (parsed: ParsedMarkdown) => {
    if (parsed.title)   setTitle(parsed.title);
    if (parsed.slug)    setSlug(parsed.slug);
    if (parsed.excerpt) setExcerpt(parsed.excerpt);
    if (parsed.body)    setContent(parsed.body);
    showToast(parsed.hasFrontmatter
      ? `✅ "${parsed.title || "arquivo"}" importado — revise e salve`
      : "✅ Conteúdo importado — revise e salve"
    );
  };


  // Wait for auth to be ready before fetching — avoids race condition with Firebase session restore
  useEffect(() => {
    if (!id || !user) return;
    setLoading(true);
    getPostById(id)
      .then((p) => {
        if (p) {
          setPost(p);
          setTitle(p.title);
          setSlug(p.slug);
          setExcerpt(p.excerpt);
          setContent(p.content);
          setStatus(p.status);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("Erro ao carregar post:", err);
        setError("Não foi possível carregar o post. Verifique se você está logado.");
        setLoading(false);
      });
  }, [id, user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !post) return;
    if (!title.trim() || !content.trim()) {
      setError("Título e conteúdo são obrigatórios.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const finalSlug = slug || slugify(title);
      await updatePost(id, {
        title: title.trim(),
        slug: finalSlug,
        excerpt: excerpt.trim(),
        content: content.trim(),
        status,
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
        await new Promise((r) => setTimeout(r, 1200));
      }

      router.push("/admin");
    } catch (err) {
      console.error(err);
      setError("Erro ao salvar. Tente novamente.");
      setSaving(false);
    }
  };


  if (loading) {
    return (
      <AdminGuard>
        <div className="container" style={{ padding: "var(--space-xl)" }}>
          <div className="spinner" role="status" />
        </div>
      </AdminGuard>
    );
  }

  if (!post) {
    return (
      <AdminGuard>
        <div className="container" style={{ padding: "var(--space-xl)" }}>
          <p>Post não encontrado.</p>
        </div>
      </AdminGuard>
    );
  }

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
                Editar carta
              </h1>
            </div>
            <MarkdownUpload compact onImport={handleImport} />
          </div>
        </div>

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

          <div className="form-grid-2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-lg)" }}>
            <div className="form-group">
              <label className="form-label" htmlFor="edit-title">Título *</label>
              <input
                id="edit-title"
                className="form-input"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="edit-slug">Slug</label>
              <input
                id="edit-slug"
                className="form-input"
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="edit-excerpt">Resumo</label>
            <input
              id="edit-excerpt"
              className="form-input"
              type="text"
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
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
              <span className="text-sm">Publicado</span>
            </label>

            {/* Manual download button — always available */}
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              title="Baixar versão .md deste post"
              onClick={() => {
                downloadPostAsMarkdown({
                  title,
                  slug,
                  excerpt,
                  content,
                  status,
                  authorName: user?.displayName ?? "André Lemos",
                });
                showToast(`📄 "${slug || "post"}.md" baixado!`);
              }}
            >
              ⬇ .md
            </button>

            <button type="button" className="btn btn-ghost" onClick={() => router.push("/admin")} disabled={saving}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "Salvando..." : status === "draft" ? "Salvar rascunho" : "Salvar alterações"}
            </button>
          </div>
        </form>
      </div>
    </AdminGuard>
  );
}
