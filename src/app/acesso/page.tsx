import GoogleSignIn from "@/components/GoogleSignIn";
import Link from "next/link";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Acesso Restrito",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AcessoPage() {
  return (
    <div className="container" style={{ minHeight: "60vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "var(--space-xl)" }}>
      <h1 style={{ fontSize: "var(--font-size-2xl)", color: "var(--ink-light)" }}>Acesso</h1>
      <GoogleSignIn />
      <Link href="/" className="btn btn-ghost" style={{ marginTop: "var(--space-2xl)" }}>
        &larr; Voltar
      </Link>
    </div>
  );
}
