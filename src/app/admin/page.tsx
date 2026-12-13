"use client";
import { useEffect, useState } from "react";
import { getPosts, deletePost, updatePost, Post } from "@/lib/posts";
import AdminGuard from "@/components/AdminGuard";
import { formatDateShort, downloadPostAsMarkdown } from "@/lib/utils";
import Link from "next/link";
import { useAuth } from "@/lib/auth";

export default function AdminPage() {
  const { user } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 4000);
  };

  const fetchPosts = () => {
    if (!user) return;
    setLoading(true);
    getPosts("all", user.uid)
      .then(setPosts)
      .catch((err) => { console.error(err); showToast("Erro ao carregar posts."); })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (user) fetchPosts();
  }, [user]);

  const handleDeleteConfirm = async (post: Post) => {
    setDeletingId(post.id);
    try {
      await deletePost(post.id);
      setPosts((prev) => prev.filter((p) => p.id !== post.id));
      showToast(
        post.status === "published"
          ? `"${post.title}" deletado. Faça um novo deploy para atualizar o site.`
          : `"${post.title}" deletado.`
      );
    } catch (err) {
      console.error(err);
      showToast("Erro ao deletar. Tente novamente.");
    } finally {
      setDeletingId(null);
      setConfirmDeleteId(null);
    }
  };

  const handleToggleStatus = async (post: Post) => {
    const newStatus = post.status === "published" ? "draft" : "published";
    try {
      await updatePost(post.id, { status: newStatus });
      setPosts((prev) =>
        prev.map((p) => (p.id === post.id ? { ...p, status: newStatus } : p))
      );
      showToast(
        newStatus === "published"
          ? `"${post.title}" publicado. Faça um novo deploy para a carta aparecer no site.`
          : `"${post.title}" movido para rascunho. Faça um novo deploy para atualizar o site.`
      );
    } catch (err) {
      console.error(err);
      showToast("Erro ao alterar status.");
    }
  };

  return (
    <AdminGuard>
      <div className="container" style={{ padding: "var(--space-xl) var(--space-lg)" }}>
        {/* Toast */}
        {toast && (
          <div role="status" aria-live="polite" style={{
            position: "fixed", bottom: "var(--space-lg)", right: "var(--space-lg)",
            background: "var(--ink)", color: "var(--paper)",
            padding: "var(--space-sm) var(--space-lg)", borderRadius: "var(--border-radius)",
            boxShadow: "var(--shadow-md)", fontSize: "var(--font-size-sm)", zIndex: 500,
          }}>
            {toast}
          </div>
        )}
        {/* Header */}
        <div className="admin-header" style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: "var(--space-xl)",
        }}>
          <div>
            <h1 style={{ fontSize: "var(--font-size-2xl)", marginBottom: "var(--space-xs)" }}>
              ✍ Painel de Admin
            </h1>
            <p className="text-muted text-sm">{posts.length} carta(s) no total</p>
            <p className="text-muted text-sm">O site público atualiza no próximo deploy.</p>
          </div>
          <div className="admin-header__actions" style={{ display: "flex", gap: "var(--space-sm)" }}>
            <Link href="/" className="btn btn-ghost btn-sm">
              ← Blog
            </Link>
            <Link href="/admin/novo" className="btn btn-ghost btn-sm" title="Importar arquivo .md">
              ⬆ Importar .md
            </Link>
            <Link href="/admin/novo" className="btn btn-primary">
              + Nova carta
            </Link>
          </div>
        </div>

        {/* Table */}
        {loading ? (
          <div className="spinner" role="status" />
        ) : posts.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state__icon">📝</div>
            <h2 className="empty-state__title">Nenhuma carta ainda</h2>
            <p className="mt-lg">
              <Link href="/admin/novo" className="btn btn-primary">
                Escreva a primeira
              </Link>
            </p>
          </div>
        ) : (
          <div
            className="admin-table-wrapper"
            style={{
              background: "var(--paper)",
              borderRadius: "2px",
              boxShadow: "var(--shadow-sm)",
              overflow: "hidden",
            }}
          >
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Título</th>
                  <th>Slug</th>
                  <th>Status</th>
                  <th>Criado</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {posts.map((post) => (
                  <tr key={post.id}>
                    <td data-label="Título">
                      <strong>{post.title}</strong>
                    </td>
                    <td data-label="Slug">
                      <code style={{ fontSize: "0.8rem" }}>{post.slug}</code>
                    </td>
                    <td data-label="Status">
                      <span className={`badge badge--${post.status}`}>
                        {post.status === "published" ? "Publicado" : "Rascunho"}
                      </span>
                    </td>
                    <td data-label="Criado" className="text-sm text-muted">
                      {formatDateShort(post.createdAt)}
                    </td>
                    <td data-label="Ações">
                      <div className="admin-table__actions">
                        {post.status === "published" && (
                          <Link
                            href={`/${post.slug}`}
                            className="btn btn-ghost btn-sm"
                            target="_blank"
                          >
                            Ver
                          </Link>
                        )}
                        <Link
                          href={`/admin/${post.id}/editar`}
                          className="btn btn-ghost btn-sm"
                        >
                          Editar
                        </Link>
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => handleToggleStatus(post)}
                        >
                          {post.status === "published" ? "↓ Rascunho" : "↑ Publicar"}
                        </button>
                        <button
                          className="btn btn-ghost btn-sm"
                          title="Baixar .md"
                          onClick={() =>
                            downloadPostAsMarkdown({
                              title: post.title,
                              slug: post.slug,
                              excerpt: post.excerpt,
                              content: post.content,
                              status: post.status,
                              authorName: post.authorName,
                              createdAt: post.createdAt,
                              publishedAt: post.publishedAt,
                            })
                          }
                        >
                          ⬇ .md
                        </button>
                        {confirmDeleteId === post.id ? (
                          <span style={{ display: "flex", gap: "var(--space-xs)", alignItems: "center" }}>
                            <span className="text-sm text-muted">Confirmar?</span>
                            <button
                              className="btn btn-danger btn-sm"
                              disabled={deletingId === post.id}
                              onClick={() => handleDeleteConfirm(post)}
                            >
                              {deletingId === post.id ? "…" : "Sim"}
                            </button>
                            <button
                              className="btn btn-ghost btn-sm"
                              onClick={() => setConfirmDeleteId(null)}
                            >
                              Não
                            </button>
                          </span>
                        ) : (
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => setConfirmDeleteId(post.id)}
                          >
                            Deletar
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminGuard>
  );
}
