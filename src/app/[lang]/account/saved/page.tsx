import { SavedPostsPage } from "@/components/saved-posts";

export const metadata = { title: "Saved", robots: { index: false } };

export default function Page() {
  return <SavedPostsPage />;
}
