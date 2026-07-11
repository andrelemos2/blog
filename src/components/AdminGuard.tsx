"use client";
import { useAuth } from "@/lib/auth";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function AdminGuard({ children }: { children: React.ReactNode }) {
  const { user, isAdmin, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !isAdmin) {
      router.push("/"); // basePath '/blog' is already prefixed by Next.js
    }
  }, [loading, isAdmin, router]);

  if (loading) {
    return (
      <div className="flex-center" style={{ minHeight: "60vh" }}>
        <div className="spinner" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="flex-center" style={{ minHeight: "60vh", flexDirection: "column", gap: "var(--space-md)" }}>
        <p className="text-muted">Acesso restrito. Faça login com sua conta Google.</p>
      </div>
    );
  }

  return <>{children}</>;
}
