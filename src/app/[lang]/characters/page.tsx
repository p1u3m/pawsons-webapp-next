import Link from "next/link";
import { FluentEmoji } from "@/components/finch/fluent-emoji";
import { BannerCard, ChibiStill, kitButton } from "@/components/kit/kit";
import { Page, PageHeader } from "@/components/layout/page-layout";
import { getT } from "@/lib/i18n/server";
import { QUIZ_QUESTIONS } from "@/lib/quiz-config";
import { CharacterGrid } from "./character-grid";

export const metadata = { title: "Characters" };

export default async function CharactersPage() {
  const { tr } = await getT();
  return (
    <Page className="md:gap-8">
      <PageHeader
        title={
          <span className="inline-flex items-center gap-2">
            <FluentEmoji name="paw_prints" size={36} outline={false} />
            {tr("ตัวละคร", "Characters")}
          </span>
        }
        lead={tr(
          "สี่บ้าน บ้านละสี่ตัว แตะที่เพื่อนเพื่อทำความรู้จัก",
          "Four houses, four friends in each. Tap a friend to get to know them.",
        )}
      />
      <CharacterGrid />
      <BannerCard
        title={tr("ยังไม่รู้ว่าเป็นตัวไหน?", "Not sure which one you are?")}
        titleId="characters-quiz"
        text={tr(
          `ทำควิซ ${QUIZ_QUESTIONS.length} ข้อ แล้วพบเพื่อนของคุณ`,
          `Take the ${QUIZ_QUESTIONS.length}-question quiz and meet your friend.`,
        )}
        bigArt
        action={
          <Link href="/quiz" className={kitButton({ tone: "white", size: "sm" })}>
            {tr("เริ่มทำควิซ", "Take the quiz")}
          </Link>
        }
        art={<ChibiStill type="INFP" size={176} className="h-auto w-full" />}
      />
    </Page>
  );
}
