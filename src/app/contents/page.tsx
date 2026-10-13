import { ContentsBrowser } from "@/components/contents-browser";
import { EmptyState } from "@/components/states";
import { getCategories, getContents } from "@/lib/contents";

export const metadata = { title: "Contents" };

// Posts change rarely: serve a static page and refresh it at most every 5 minutes.
export const revalidate = 300;

export default async function Page() {
  const [posts, categories] = await Promise.all([getContents(), getCategories()]);
  return (
    <div className="wrap grid gap-6 pt-6 pb-16 md:gap-8 md:pt-10">
      <header className="grid gap-2">
        <h1 className="text-[clamp(32px,4.2vw,44px)]">เรื่องเล็ก ๆ จากเพื่อน ๆ</h1>
        <p className="max-w-[48ch] text-body text-ink-soft">
          สถานการณ์และคำคมที่เพื่อนแต่ละตัวอยากเล่าให้ฟัง
        </p>
      </header>
      {posts.length === 0 ? (
        <EmptyState title="ยังไม่มีเรื่องเล็ก ๆ" headingLevel={2}>
          ไว้แวะมาใหม่อีกครั้งนะ เพื่อน ๆ กำลังเตรียมเรื่องมาเล่า
        </EmptyState>
      ) : (
        <ContentsBrowser posts={posts} categories={categories} />
      )}
    </div>
  );
}
