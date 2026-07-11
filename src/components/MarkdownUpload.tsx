"use client";
import { useRef, useState } from "react";
import { parseMarkdownFile, ParsedMarkdown } from "@/lib/utils";

interface MarkdownUploadProps {
  onImport: (parsed: ParsedMarkdown) => void;
  /** Optional: compact icon-only mode */
  compact?: boolean;
}

export default function MarkdownUpload({ onImport, compact = false }: MarkdownUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");

  const processFile = (file: File) => {
    setError("");

    if (!file.name.endsWith(".md") && !file.name.endsWith(".markdown") && !file.name.endsWith(".txt")) {
      setError("Apenas arquivos .md, .markdown ou .txt são aceitos.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      if (!content) {
        setError("Não foi possível ler o arquivo.");
        return;
      }
      const parsed = parseMarkdownFile(content);
      onImport(parsed);
    };
    reader.onerror = () => setError("Erro ao ler o arquivo.");
    reader.readAsText(file, "utf-8");
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
    // Reset so the same file can be re-uploaded
    e.target.value = "";
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  if (compact) {
    return (
      <>
        <input
          ref={inputRef}
          type="file"
          accept=".md,.markdown,.txt"
          onChange={handleFileChange}
          style={{ display: "none" }}
          aria-label="Importar arquivo Markdown"
        />
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          title="Importar arquivo .md"
          onClick={() => inputRef.current?.click()}
        >
          ⬆ Importar .md
        </button>
        {error && (
          <span style={{ fontSize: "0.75rem", color: "#b94040", marginLeft: "var(--space-sm)" }}>
            {error}
          </span>
        )}
      </>
    );
  }

  // Full drag-and-drop zone mode
  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept=".md,.markdown,.txt"
        onChange={handleFileChange}
        style={{ display: "none" }}
        aria-label="Importar arquivo Markdown"
      />

      <div
        role="button"
        tabIndex={0}
        aria-label="Arraste um arquivo .md ou clique para importar"
        className={`md-dropzone${dragging ? " md-dropzone--active" : ""}`}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
      >
        <span className="md-dropzone__icon">📄</span>
        <span className="md-dropzone__label">
          Arraste um arquivo <code>.md</code> aqui ou{" "}
          <span style={{ color: "var(--accent)", textDecoration: "underline" }}>clique para escolher</span>
        </span>
        <span className="md-dropzone__hint">
          O frontmatter YAML será lido automaticamente
        </span>
      </div>

      {error && (
        <p role="alert" style={{ color: "#b94040", fontSize: "var(--font-size-sm)", marginTop: "var(--space-xs)" }}>
          {error}
        </p>
      )}
    </div>
  );
}
