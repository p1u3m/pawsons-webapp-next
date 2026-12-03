import Link from "next/link";
import { FluentEmoji } from "@/components/finch/fluent-emoji";
import { BannerCard, ChibiStill, kitButton } from "@/components/kit/kit";
import { Page, PageHeader } from "@/components/layout/page-layout";
import { QUIZ_QUESTIONS } from "@/lib/quiz-config";
import { CharacterGrid } from "./character-grid";

export const metadata = { title: "Characters" };

export default function CharactersPage() {
  return (
    <Page className="md:gap-8">
      <PageHeader
        title={
          <span className="inline-flex items-center gap-2">
            <FluentEmoji name="paw_prints" size={36} outline={false} />
            ตัวละคร
          </span>
        }
        lead="สี่บ้าน บ้านละสี่ตัว แตะที่เพื่อนเพื่อทำความรู้จัก"
      />
      <CharacterGrid />
      <BannerCard
        title="ยังไม่รู้ว่าเป็นตัวไหน?"
        titleId="characters-quiz"
        text={`ทำควิซ ${QUIZ_QUESTIONS.length} ข้อ แล้วพบเพื่อนของคุณ`}
        bigArt
        action={
          <Link href="/quiz" className={kitButton({ tone: "white", size: "sm" })}>
            เริ่มทำควิซ
          </Link>
        }
        art={<ChibiStill type="INFP" size={176} className="h-auto w-full" />}
      />
    </Page>
  );
}
