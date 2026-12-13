// Server Component wrapper — required for generateStaticParams with static export
import EditarClient from "./EditarClient";

export function generateStaticParams() {
  // The editor loads the real id in the browser.
  // Firebase Hosting rewrites /blog/admin/*/* to this page.
  return [{ id: "_placeholder" }];
}

export default function EditarPostPage() {
  return <EditarClient />;
}
