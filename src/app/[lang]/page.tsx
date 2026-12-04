import Link from "next/link";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/ssr";
import { ContentCard } from "@/components/content-card";
import { HomeView } from "@/components/home/home-view";
import { LiftLobby } from "@/components/home/lift-lobby";
import { BannerCard, ChibiStill, kitButton } from "@/components/kit/kit";
import { PageSection, sectionLink } from "@/components/layout/page-layout";
import { getCategories, getContents } from "@/lib/contents";
import { getT } from "@/lib/i18n/server";
import { layoutOf, type ContentRow } from "@/lib/posts";

/** The newest stories, four of them. */
async function Latest({ posts }: { posts: ContentRow[] }) {
  if (posts.length === 0) return null;
  const { tr } = await getT();
  return (
    <PageSection
      titleId="home-latest"
      title={tr("เรื่องเล็ก ๆ ล่าสุด", "Latest little stories")}
      action={
        <Link href="/contents" className={sectionLink}>
          {tr("อ่านทั้งหมด", "Read them all")}{" "}
          <ArrowRightIcon size={16} weight="bold" aria-hidden />
        </Link>
      }
    >
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        {posts.map((post) => (
          <li key={post.id} className="min-w-0">
            <ContentCard post={post} />
          </li>
        ))}
      </ul>
    </PageSection>
  );
}

/** Two more ways in: the collection book and the shop. */
async function MoreToDo() {
  const { tr } = await getT();
  return (
    <PageSection titleId="home-more" title={tr("มีอะไรให้ทำอีก", "More to do")}>
      <div className="grid gap-4 md:grid-cols-2">
        <BannerCard
          eyebrow={tr("สมุดสะสม", "Collection book")}
          title={tr("เก็บของสะสมจากเพื่อนทุกตัว", "Collect gifts from every friend")}
          text={tr(
            "อ่านเรื่องเล่าและทำควิซ แล้วของชิ้นใหม่จะมาเติมในสมุด",
            "Read stories and take the quiz, and new pieces will fill your book.",
          )}
          art={<ChibiStill type="INFP" size={176} className="h-auto w-full" />}
          action={
            <Link href="/collectibles" className={kitButton({ tone: "white", size: "sm" })}>
              {tr("เปิดสมุดสะสม", "Open the book")}
            </Link>
          }
          className="h-full"
        />
        <BannerCard
          eyebrow={tr("ร้านค้า", "Shop")}
          title={tr("ของจากเพื่อน ๆ ส่งฟรีทุกออเดอร์", "Things from the friends, free delivery")}
          text={tr(
            "สติ๊กเกอร์ โปสการ์ด และของตัวเล็ก ๆ ไว้แต่งโต๊ะ",
            "Stickers, postcards and little things for your desk.",
          )}
          art={<ChibiStill type="ESFP" size={176} className="h-auto w-full" />}
          action={
            <Link href="/shop" className={kitButton({ tone: "white", size: "sm" })}>
              {tr("ไปที่ร้านค้า", "Go to the shop")}
            </Link>
          }
          className="h-full"
        />
      </div>
    </PageSection>
  );
}

function Landing({ latest }: { latest: ContentRow[] }) {
  return (
    <div className="wrap page-top grid grid-cols-1 gap-14 pb-[calc(110px+env(safe-area-inset-bottom))] md:gap-20 md:pb-24">
      <LiftLobby />
      <Latest posts={latest} />
      <MoreToDo />
    </div>
  );
}

// Posts change rarely: serve a static page and refresh it at most every 5 minutes.
export const revalidate = 300;

export default async function Home() {
  const [posts, categories] = await Promise.all([getContents(), getCategories()]);
  // The room picks today's quote and stories in the browser; bodies are not needed for the cards.
  const lean = posts.map((p) => ({ ...p, body_1: null, body_2: null }));
  const isQuote = (p: ContentRow) => layoutOf(p.category, categories) === "quote";
  const stories = lean.filter((p) => !isQuote(p));
  // The landing shows stories in the site's language only; the room still gets them all
  // (it prefers the site's language itself).
  const lang = (await getT()).lang;
  return (
    <>
      <HomeView
        hero={<Landing latest={stories.filter((p) => p.language === lang).slice(0, 4)} />}
        quotes={lean.filter(isQuote)}
        stories={stories}
      />
    </>
  );
}
