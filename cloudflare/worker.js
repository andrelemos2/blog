// Cloudflare Worker — Proxy /blog/* → Firebase Hosting + Security Headers
// Deploy em: Cloudflare Dashboard → Workers & Pages → Create Worker
// Route:     andrelemos.io/blog/* → este worker

const FIREBASE_HOST = "andrelemos-blog.web.app";

const SECURITY_HEADERS = {
  "X-Content-Type-Options":  "nosniff",
  "X-Frame-Options":         "SAMEORIGIN",
  "Referrer-Policy":         "strict-origin-when-cross-origin",
  "Permissions-Policy":      "camera=(), microphone=(), geolocation=()",
  "Content-Security-Policy": [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://apis.google.com https://*.firebaseio.com https://www.gstatic.com",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com data:",
    "img-src 'self' data: https:",
    "connect-src 'self' https://*.googleapis.com https://*.firebaseio.com https://firestore.googleapis.com wss://*.firebaseio.com",
    "frame-src https://andrelemos-blog.firebaseapp.com",
    "frame-ancestors 'none'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; "),
};

export default {
  async fetch(request) {
    const url = new URL(request.url);

    if (url.pathname.startsWith("/blog")) {
      const newUrl = new URL(url.toString());
      newUrl.hostname = FIREBASE_HOST;
      newUrl.protocol = "https:";
      newUrl.port = "";

      const newRequest = new Request(newUrl.toString(), {
        method: request.method,
        headers: request.headers,
        body: request.method !== "GET" && request.method !== "HEAD"
          ? request.body
          : undefined,
        redirect: "follow",
      });

      const response = await fetch(newRequest);
      const headers = new Headers(response.headers);

      // Injectar / sobrescrever security headers
      for (const [key, value] of Object.entries(SECURITY_HEADERS)) {
        headers.set(key, value);
      }

      return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers,
      });
    }

    return fetch(request);
  },
};

