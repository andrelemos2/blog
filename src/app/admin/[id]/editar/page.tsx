// Server Component wrapper — required for generateStaticParams with static export
import EditarClient from "./EditarClient";

export function generateStaticParams() {
  // Placeholder: real posts are loaded client-side via Firestore.
  // Firebase Hosting rewrites serve index.html for all paths.
  return [{ id: "_placeholder" }];
}

export default function EditarPostPage() {
  return <EditarClient />;
}
