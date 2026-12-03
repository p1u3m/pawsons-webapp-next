import { Card } from "@/components/card";
import { sectionKinds, type SectionKind } from "@/lib/details";
import { getLang } from "@/lib/i18n/server";
import { cn } from "@/lib/utils";

type Section = { kind: SectionKind; text: string; textEn: string; image: string };

/**
 * Four short cards about one character, each beside its moving picture. The pictures are
 * animated webp that always play, whatever the reduced-motion setting (as the home chibis do). Needs style={houseVars(house)} above it.
 */
export async function CharacterSections({
  name,
  sections,
  labelledBy,
}: {
  name: string;
  sections: Section[];
  labelledBy: string;
}) {
  const en = (await getLang()) === "en";
  return (
    <ul aria-labelledby={labelledBy} className="grid gap-3 md:gap-4">
      {sections.map((s, i) => (
        <li key={s.kind}>
          <Card
            className={cn(
              "flex flex-col items-stretch gap-0 overflow-hidden p-0 md:flex-row md:p-0",
              i % 2 === 1 && "md:flex-row-reverse",
            )}
          >
            {/* On a phone the picture is a band above the text, so the text keeps the full width. */}
            <div className="grid shrink-0 place-items-center bg-(--band) p-3 *:w-32 md:w-60 md:p-4 md:*:w-full">
              {/* Animated webp must bypass next/image (it would re-encode to a still). It always plays, like the home chibis. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`${s.image}.webp`}
                alt={`${name} · ${sectionKinds[s.kind].en}`}
                width={320}
                height={320}
                loading="lazy"
                decoding="async"
                className="h-auto w-full"
              />
            </div>
            <div className="grid content-center gap-2 p-5 md:gap-3 md:p-8">
              <h3 className="grid gap-0.5">
                <span lang="en" className="text-lead font-medium text-(--house-ink)">
                  {sectionKinds[s.kind].en}
                </span>
                {en ? null : (
                  <span className="text-body-sm text-ink-muted">{sectionKinds[s.kind].th}</span>
                )}
              </h3>
              <p className="text-body text-ink-soft md:text-lead">{en ? s.textEn : s.text}</p>
            </div>
          </Card>
        </li>
      ))}
    </ul>
  );
}
