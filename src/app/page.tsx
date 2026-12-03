import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/ssr";
import { ContentCard } from "@/components/content-card";
import { Chibi } from "@/components/finch/finch-ui";
import { HOUSE_THEMES, type HouseId } from "@/components/finch/finch-shared";
import { HomeView } from "@/components/home/home-view";
import { BannerCard, ChibiStill, kitButton, themeVars } from "@/components/kit/kit";
import { PageSection, sectionLink } from "@/components/layout/page-layout";
import { getCategories, getContents } from "@/lib/contents";
import { characters, getCharacter, houses } from "@/lib/data";
import { layoutOf, type ContentRow } from "@/lib/posts";
import { QUIZ_QUESTIONS } from "@/lib/quiz-config";
import { cn } from "@/lib/utils";

/**
 * Five friends from all four houses, each on a disc in the colour of their house,
 * overlapping in depth: the middle one nearest, the ends farthest (smaller, higher, paler).
 */
const HERO = ["ENTP", "INFJ", "INFP", "ISFJ", "ESTP"];
const HERO_DEPTH = [2, 1, 0, 1, 2];
const heroDepth = [
  "z-30 w-24 xs:w-28 lg:w-36",
  "z-20 -mx-5 mb-4 w-18 xs:w-21 lg:-mx-7 lg:mb-6 lg:w-27",
  "z-10 mb-8 w-14 xs:w-16 lg:mb-11 lg:w-21",
];
/**
 * Farther friends fade toward white but stay solid (no see-through): contrast then
 * brightness mixes each colour with white, 15% for the middle pair and 30% for the ends.
 * On the disc and friend only, so the white ring that separates them stays as it is.
 */
const heroFade = [
  "",
  "[filter:contrast(.74)_brightness(1.15)]",
  "[filter:contrast(.54)_brightness(1.3)]",
];

/** The five friends on their discs, standing on a cream card with the logo under them. */
function HeroArt() {
  const hero = HERO.map((t) => getCharacter(t)!);
  return (
    <div className="grid place-items-center rounded-(--finch-r-card) bg-(--finch-card) px-4 pt-14 pb-8 shadow-(--finch-ledge) md:pt-20 md:pb-12">
      <ul className="flex w-full items-end justify-center" aria-hidden="true">
        {hero.map((c, i) => (
          <li
            key={c.type}
            className={`relative aspect-square shrink-0 rounded-full ring-4 ring-(--finch-card) ${heroDepth[HERO_DEPTH[i]]}`}
          >
            <span
              style={{ backgroundColor: HOUSE_THEMES[c.house.id].page }}
              className={`absolute inset-0 rounded-full ${heroFade[HERO_DEPTH[i]]}`}
            >
              <Chibi
                type={c.type}
                size={176}
                priority
                className="absolute bottom-1 left-1/2 h-auto w-[136%] max-w-none -translate-x-1/2"
              />
            </span>
          </li>
        ))}
      </ul>
      <Image
        src="/logos/Logo_main.svg"
        width={220}
        height={46}
        alt="Pawsons"
        priority
        className="mt-8 h-9 w-auto md:h-10"
      />
    </div>
  );
}

/** The quiz invitation: the first screen for someone who has not played yet. */
function QuizHero() {
  return (
    <section
      aria-labelledby="home-title"
      className="grid items-center gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] md:gap-12"
    >
      <div className="grid justify-items-center gap-5 text-center md:justify-items-start md:text-left">
        <h1
          id="home-title"
          className="text-[clamp(34px,5vw,56px)] leading-[1.12] font-bold tracking-tight text-balance"
        >
          คุณคือตัวละคร
          <br />
          ไหนในบ้านของเรา?
        </h1>
        <p className="max-w-[40ch] text-lead text-ink-muted">
          ตอบคำถามสั้น ๆ แล้วพบเพื่อนตัวน้อยที่เหมือนคุณที่สุด พร้อมห้องของตัวเองไว้แวะมาทุกวัน
        </p>
        <ul className="flex flex-wrap justify-center gap-2 md:justify-start" aria-label="ควิซนี้มี">
          {[
            { text: `${QUIZ_QUESTIONS.length} คำถาม`, house: houses[0] },
            { text: `${characters.length} ตัวละคร`, house: houses[1] },
            { text: `${houses.length} บ้าน`, house: houses[2] },
          ].map((p) => (
            <li
              key={p.text}
              style={{
                backgroundColor: HOUSE_THEMES[p.house.id].soft,
                color: HOUSE_THEMES[p.house.id].bar,
              }}
              className="rounded-full px-3.5 py-1 text-body-sm font-bold"
            >
              {p.text}
            </li>
          ))}
        </ul>
        <div className="flex w-full flex-wrap justify-center gap-3 pt-1 md:justify-start">
          <Link href="/quiz" className={cn(kitButton(), "min-w-48 max-xs:w-full")}>
            เริ่มทำควิซ
          </Link>
          <Link
            href="/characters"
            className={cn(kitButton({ tone: "white" }), "min-w-48 max-xs:w-full")}
          >
            ดูเพื่อนทั้งหมด
          </Link>
        </div>
      </div>
      <div className="max-md:order-first">
        <HeroArt />
      </div>
    </section>
  );
}

/** One friend who stands for each house on its banner. */
const HOUSE_FACE: Record<HouseId, string> = {
  lavender: "INTJ",
  clover: "INFP",
  "forget-me-not": "ISFJ",
  dandelion: "ESFP",
};

/** The four houses as banners on their own pattern, a friend from the house peeking in. */
function Houses() {
  return (
    <PageSection
      titleId="home-houses"
      title="สี่บ้าน สี่แบบของความสบายใจ"
      action={
        <Link href="/houses" className={sectionLink}>
          ดูทุกบ้าน <ArrowRightIcon size={16} weight="bold" aria-hidden />
        </Link>
      }
    >
      <ul className="grid gap-3 md:grid-cols-2 md:gap-4">
        {houses.map((house) => (
          <li key={house.id} style={themeVars(house.id)}>
            <BannerCard
              pattern={house}
              eyebrow={house.name}
              title={house.thai}
              titleId={`home-house-${house.id}`}
              text={`เพื่อน ${characters.filter((c) => c.house.id === house.id).length} ตัวในบ้านนี้`}
              action={
                <Link href={`/houses/${house.id}`} className={kitButton({ size: "sm" })}>
                  รู้จักบ้าน <span lang="en">{house.name}</span>
                </Link>
              }
              art={<ChibiStill type={HOUSE_FACE[house.id]} size={176} />}
              className="h-full"
            />
          </li>
        ))}
      </ul>
    </PageSection>
  );
}

/** The newest stories, four of them. */
function Latest({ posts }: { posts: ContentRow[] }) {
  if (posts.length === 0) return null;
  return (
    <PageSection
      titleId="home-latest"
      title="เรื่องเล็ก ๆ ล่าสุด"
      action={
        <Link href="/contents" className={sectionLink}>
          อ่านทั้งหมด <ArrowRightIcon size={16} weight="bold" aria-hidden />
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
function MoreToDo() {
  return (
    <PageSection titleId="home-more" title="มีอะไรให้ทำอีก">
      <div className="grid gap-4 md:grid-cols-2">
        <BannerCard
          eyebrow="สมุดสะสม"
          title="เก็บของสะสมจากเพื่อนทุกตัว"
          text="อ่านเรื่องเล่าและทำควิซ แล้วของชิ้นใหม่จะมาเติมในสมุด"
          art={<ChibiStill type="INFP" size={176} className="h-auto w-full" />}
          action={
            <Link href="/collectibles" className={kitButton({ tone: "white", size: "sm" })}>
              เปิดสมุดสะสม
            </Link>
          }
          className="h-full"
        />
        <BannerCard
          eyebrow="ร้านค้า"
          title="ของจากเพื่อน ๆ ส่งฟรีทุกออเดอร์"
          text="สติ๊กเกอร์ โปสการ์ด และของตัวเล็ก ๆ ไว้แต่งโต๊ะ"
          art={<ChibiStill type="ESFP" size={176} className="h-auto w-full" />}
          action={
            <Link href="/shop" className={kitButton({ tone: "white", size: "sm" })}>
              ไปที่ร้านค้า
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
      <QuizHero />
      <Houses />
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
  return (
    <>
      <HomeView
        hero={<Landing latest={stories.slice(0, 4)} />}
        quotes={lean.filter(isQuote)}
        stories={stories}
      />
    </>
  );
}
