import { ContentsBrowser } from "@/components/contents-browser";
import { FluentEmoji } from "@/components/finch/fluent-emoji";
import { Page, PageHeader } from "@/components/layout/page-layout";
import { EmptyState } from "@/components/states";
import { getCategories, getContents } from "@/lib/contents";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata() {
  const { tr } = await getT();
  return { title: tr("เรื่องเล่า", "Stories") };
}

// Posts change rarely: serve a static page and refresh it at most every 5 minutes.
export const revalidate = 300;

export default async function ContentsPage() {
  const { lang, tr } = await getT();
  // Only the stories written in the site's language.
  const [posts, categories] = await Promise.all([
    getContents({ language: lang }),
    getCategories(lang),
  ]);
  return (
    <Page className="md:gap-8">
      <PageHeader
        title={
          <span className="inline-flex items-center gap-2">
            <FluentEmoji name="open_book" size={36} outline={false} />
            {tr("เรื่องเล่าจากผองเพื่อน", "Stories from the friends")}
          </span>
        }
        lead={tr(
          "สถานการณ์และคำคมที่เพื่อนแต่ละตัวอยากเล่าให้ฟัง",
          "Moments and quotes each friend wants to share with you.",
        )}
      />
      {posts.length === 0 ? (
        <EmptyState title={tr("ยังไม่มีเรื่องเล็ก ๆ", "No stories yet")} headingLevel={2}>
          {tr(
            "ไว้แวะมาใหม่อีกครั้งนะ เพื่อน ๆ กำลังเตรียมเรื่องมาเล่า",
            "Come back soon: the friends are getting their stories ready.",
          )}
        </EmptyState>
      ) : (
        <ContentsBrowser posts={posts} categories={categories} />
      )}
    </Page>
  );
}
