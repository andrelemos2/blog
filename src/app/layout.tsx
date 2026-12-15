import type { Metadata } from "next";
import "./globals.css";
import "@/styles/letter.css";
import { AuthProvider } from "@/lib/auth";
import { RSS_URL } from "@/lib/published-posts";
import Link from "next/link";

export const metadata: Metadata = {
  title: {
    default: "André Lemos · Blog",
    template: "%s · André Lemos",
  },
  description:
    "Cartas sobre tecnologia, ideias e o dia a dia. Por André Lemos.",
  metadataBase: new URL("https://andrelemos.io"),
  alternates: {
    types: {
      "application/rss+xml": RSS_URL,
    },
  },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: "https://andrelemos.io/blog/",
    siteName: "André Lemos",
    title: "André Lemos · Blog",
    description: "Cartas sobre tecnologia, ideias e o dia a dia. Por André Lemos.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" data-scroll-behavior="smooth">
      <head>
        <link rel="preload" href="/blog/fonts/Excalifont-Regular.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body className="paper-texture">
        <AuthProvider>
          {/* Reading progress bar */}
          <div className="reading-progress" aria-hidden="true">
            <div className="reading-progress__bar" id="progress-bar" />
          </div>

          {/* Navigation */}
          <nav className="nav" role="navigation" aria-label="Navegação principal">
            <div className="nav__inner">
              <Link href="/" className="nav__logo" aria-label="André Lemos Blog — voltar ao início">
                ✉ André Lemos
              </Link>
              <div className="nav__actions">
                {/* O botão de login foi removido do layout público para maior privacidade */}
                <Link href="/" className="nav__link">Cartas</Link>
                <a href="https://andrelemos.io/" className="nav__link">Sobre mim</a>
                <a href={RSS_URL} className="nav__link">RSS</a>
              </div>
            </div>
          </nav>

          {/* Main content */}
          <main id="main-content">
            {children}
          </main>

          {/* Footer */}
          <footer
            style={{
              textAlign: "center",
              padding: "var(--space-xl) var(--space-lg)",
              color: "var(--ink-light)",
              fontSize: "var(--font-size-sm)",
              borderTop: "1px solid var(--line)",
              marginTop: "var(--space-xl)",
            }}
            role="contentinfo"
          >
            <p>
              Escrito com carinho por André Lemos ·{" "}
              <a href="https://andrelemos.io" style={{ textDecoration: "none" }}>
                andrelemos.io
              </a>
            </p>
          </footer>
        </AuthProvider>

        {/* JS fallback for reading progress (browsers without scroll-driven animations) */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                if (CSS.supports('animation-timeline', 'scroll()')) return;
                var bar = document.getElementById('progress-bar');
                if (!bar) return;
                window.addEventListener('scroll', function() {
                  var d = document.documentElement;
                  var pct = (d.scrollTop / (d.scrollHeight - d.clientHeight)) * 100;
                  bar.style.width = pct + '%';
                }, { passive: true });
              })();
            `,
          }}
        />
      </body>
    </html>
  );
}
