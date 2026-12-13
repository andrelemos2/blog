import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Página não encontrada",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <div className="container container--narrow">
      <div className="empty-state">
        <div className="empty-state__icon" aria-hidden="true">
          📭
        </div>
        <h1 className="empty-state__title">Carta não encontrada</h1>
        <p>O endereço não corresponde a uma carta publicada.</p>
        <p className="mt-lg">
          <Link href="/" className="btn btn-ghost">
            ← Voltar às cartas
          </Link>
        </p>
      </div>
    </div>
  );
}
