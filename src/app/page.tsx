import Image from "next/image";
import Link from "next/link";
import { Chibi, FinchCard, finchButton } from "@/components/finch/finch-ui";
import { HOUSE_THEMES } from "@/components/finch/finch-shared";
import { HomeView } from "@/components/home/home-view";
import { getCategories, getContents } from "@/lib/contents";
import { characters, getCharacter, houses } from "@/lib/data";
import { layoutOf, type ContentRow } from "@/lib/posts";
import { QUIZ_QUESTIONS } from "@/lib/quiz-config";
import { ROOM_BOOT_SCRIPT } from "@/lib/quiz-result";

/**
 * Five friends from all four houses, each on a disc in the colour of their house,
 * overlapping in depth: the middle one nearest, the ends farthest (smaller, higher, paler).
 */
const HERO = ["ENTP", "INFJ", "INFP", "ISFJ", "ESTP"];
const HERO_DEPTH = [2, 1, 0, 1, 2];
const heroDepth = [
  "z-30 w-22 md:w-32",
  "z-20 -mx-5 mb-4 w-17 md:-mx-7 md:mb-6 md:w-25",
  "z-10 mb-8 w-13 md:mb-11 md:w-19",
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

/** The quiz invitation, alone on the screen: what someone sees before they have played. */
function QuizHero() {
  const hero = HERO.map((t) => getCharacter(t)!);
  return (
    <div className="grid min-h-[calc(100dvh-4rem)] place-items-center px-4 pb-[calc(92px+env(safe-area-inset-bottom))] md:min-h-[calc(100dvh-6rem)] md:pb-12">
      <FinchCard className="relative grid w-full max-w-xl justify-items-center gap-6 px-5 pt-8 pb-8 text-center tiny:gap-4 tiny:pt-6 tiny:pb-6 md:py-12">
        <Image
          src="/logos/Logo_main.svg"
          width={220}
          height={46}
          alt="Pawsons"
          priority
          className="mx-auto h-10 w-auto"
        />
        <ul className="flex w-full items-end justify-center pt-8" aria-hidden="true">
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

        <h1 className="text-heading leading-[1.15] font-bold tracking-tight md:text-[clamp(2rem,4.5vw,2.75rem)]">
          คุณคือตัวละคร
          <br />
          ไหนในบ้านของเรา?
        </h1>

        <ul className="flex flex-wrap justify-center gap-2" aria-label="ควิซนี้มี">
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

        <Link href="/quiz" className={`${finchButton("accent")} min-w-48`}>
          เริ่มทำควิซ
        </Link>
      </FinchCard>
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
  return (
    <>
      {/* Marks <html data-room> before paint when this browser has a quiz result. */}
      <script dangerouslySetInnerHTML={{ __html: ROOM_BOOT_SCRIPT }} />
      <HomeView
        hero={<QuizHero />}
        quotes={lean.filter(isQuote)}
        stories={lean.filter((p) => !isQuote(p))}
      />
    </>
  );
}
