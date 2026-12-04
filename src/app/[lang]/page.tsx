import { HomeView } from "@/components/home/home-view";
import { HouseFriends, LiftSteps, QuizNudge } from "@/components/home/landing-sections";
import { LiftLobby } from "@/components/home/lift-lobby";
import { getCategories, getContents } from "@/lib/contents";
import { layoutOf, type ContentRow } from "@/lib/posts";

/** The home page before the quiz: the lift, the four houses and their friends, how it works. */
function Landing() {
  return (
    <div className="page-top grid grid-cols-1 gap-14 pb-[calc(110px+env(safe-area-inset-bottom))] md:gap-20 md:pb-24">
      <LiftLobby />
      <div className="wrap grid grid-cols-1 gap-14 md:gap-20">
        <HouseFriends />
        <LiftSteps />
        <QuizNudge />
      </div>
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
      <HomeView hero={<Landing />} quotes={lean.filter(isQuote)} stories={stories} />
    </>
  );
}
