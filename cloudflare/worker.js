// Cloudflare Worker — Proxy /blog/* → Firebase Hosting
// Deploy em: Cloudflare Dashboard → Workers & Pages → Create Worker
// Route:     andrelemos.io/blog/* → este worker

const FIREBASE_HOST = "andrelemos-blog.web.app"; // ← troque pelo seu Firebase URL

export default {
  async fetch(request) {
    const url = new URL(request.url);

    if (url.pathname.startsWith("/blog")) {
      // Rewrite hostname to Firebase Hosting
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

      // Strip security headers that might conflict with Cloudflare's own
      const headers = new Headers(response.headers);
      headers.delete("x-frame-options");

      return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers,
      });
    }

    // Pass everything else through untouched
    return fetch(request);
  },
};
