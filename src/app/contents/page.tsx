import { ContentsBrowser } from "@/components/contents-browser";
import { FluentEmoji } from "@/components/finch/fluent-emoji";
import { Page, PageHeader } from "@/components/layout/page-layout";
import { EmptyState } from "@/components/states";
import { getCategories, getContents } from "@/lib/contents";

export const metadata = { title: "Contents" };

// Posts change rarely: serve a static page and refresh it at most every 5 minutes.
export const revalidate = 300;

export default async function ContentsPage() {
  const [posts, categories] = await Promise.all([getContents(), getCategories()]);
  return (
    <Page className="md:gap-8">
      <PageHeader
        title={
          <span className="inline-flex items-center gap-2">
            <FluentEmoji name="open_book" size={36} outline={false} />
            เรื่องเล่าจากผองเพื่อน
          </span>
        }
        lead="สถานการณ์และคำคมที่เพื่อนแต่ละตัวอยากเล่าให้ฟัง"
      />
      {posts.length === 0 ? (
        <EmptyState title="ยังไม่มีเรื่องเล็ก ๆ" headingLevel={2}>
          ไว้แวะมาใหม่อีกครั้งนะ เพื่อน ๆ กำลังเตรียมเรื่องมาเล่า
        </EmptyState>
      ) : (
        <ContentsBrowser posts={posts} categories={categories} />
      )}
    </Page>
  );
}
