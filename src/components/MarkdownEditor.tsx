"use client";
import { useState, useCallback } from "react";
import { renderMarkdown } from "@/lib/utils";

interface MarkdownEditorProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
}

export default function MarkdownEditor({
  value,
  onChange,
  placeholder = "Escreva sua carta em Markdown...\n\nUse **negrito**, *itálico*, # Títulos, etc.",
}: MarkdownEditorProps) {
  const [preview, setPreview] = useState(false);
  const html = renderMarkdown(value);

  const handleTab = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === "Tab") {
        e.preventDefault();
        const start = e.currentTarget.selectionStart;
        const end = e.currentTarget.selectionEnd;
        const newVal = value.substring(0, start) + "  " + value.substring(end);
        onChange(newVal);
      }
    },
    [value, onChange]
  );

  return (
    <div>
      {/* Toolbar */}
      <div
        className="editor-toolbar"
        style={{
          display: "flex",
          gap: "var(--space-sm)",
          marginBottom: "var(--space-sm)",
          borderBottom: "1px solid var(--line)",
          paddingBottom: "var(--space-sm)",
        }}
      >
        <button
          type="button"
          className={`btn btn-sm ${!preview ? "btn-primary" : "btn-ghost"}`}
          onClick={() => setPreview(false)}
        >
          ✍ Escrever
        </button>
        <button
          type="button"
          className={`btn btn-sm ${preview ? "btn-primary" : "btn-ghost"}`}
          onClick={() => setPreview(true)}
        >
          👁 Prévia
        </button>
        <span
          style={{
            marginLeft: "auto",
            fontSize: "var(--font-size-sm)",
            color: "var(--ink-light)",
            alignSelf: "center",
          }}
        >
          {value.length} caracteres · {value.split(/\s+/).filter(Boolean).length} palavras
        </span>
      </div>

      {!preview ? (
        <textarea
          id="editor-content"
          className="form-textarea"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleTab}
          placeholder={placeholder}
          style={{
            minHeight: "420px",
            fontFamily: "var(--font-hand)",
            lineHeight: "var(--line-height)",
          }}
        />
      ) : (
        <div
          className="letter"
          style={{
            minHeight: "420px",
            margin: 0,
            boxShadow: "none",
            border: "1.5px solid var(--line)",
            borderRadius: "2px",
          }}
        >
          <p className="letter__salutation" style={{ marginBottom: "var(--space-lg)" }}>
            Querido leitor,
          </p>
          <div
            className="letter__body"
            dangerouslySetInnerHTML={{ __html: html || "<p style='color:var(--ink-light)'>Nada escrito ainda...</p>" }}
            style={{ paddingLeft: 0 }}
          />
        </div>
      )}
    </div>
  );
}
