// Server Component wrapper — required for generateStaticParams with static export
import PostClient from "./PostClient";

export function generateStaticParams() {
  // Placeholder: real posts are loaded client-side via Firestore.
  // Firebase Hosting rewrites serve index.html for all paths.
  return [{ slug: "_placeholder" }];
}

export default function PostPage() {
  return <PostClient />;
}
