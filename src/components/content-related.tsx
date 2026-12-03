import { ContentCarousel } from "@/components/content-carousel";
import { getT } from "@/lib/i18n/server";
import type { ContentRow } from "@/lib/posts";

/**
 * Under a post, most related first: the same topic told by friends of the same house, the same
 * topic told by friends of other houses (a situation's other versions, or the same category for a
 * quote), then more about the same character. A post shows in the first row that has it, never
 * twice. Each row is a strip to swipe through, in a new order on every load. A row with nothing in
 * it is left out; with nothing at all the whole section is.
 */
export async function ContentRelated({
  characterName,
  houseName,
  houseTypes,
  topicLabel,
  sameTopic,
  sameCharacter,
}: {
  characterName: string | null;
  houseName: string | null;
  /** The other characters of this post's house. */
  houseTypes: string[];
  /** What the topic row is called: "เรื่องเดียวกัน" for a situation, the category for a quote. */
  topicLabel: string;
  sameTopic: ContentRow[];
  sameCharacter: ContentRow[];
}) {
  const topicInHouse = sameTopic.filter((post) => houseTypes.includes(post.character_type));
  const topicElsewhere = sameTopic.filter((post) => !houseTypes.includes(post.character_type));
  const shown = new Set(sameTopic.map((post) => post.id));
  const character = sameCharacter.filter((post) => !shown.has(post.id));

  if (sameTopic.length === 0 && character.length === 0) return null;
  const { tr } = await getT();
  return (
    <section aria-labelledby="related-title" className="mt-14 grid gap-8 md:mt-16 md:gap-10">
      <h2 id="related-title" className="text-title text-balance md:text-heading">
        {tr("เรื่องเล็ก ๆ ที่น่าอ่านต่อ", "More stories to read")}
      </h2>
      {topicInHouse.length > 0 ? (
        <ContentCarousel
          title={
            houseName
              ? tr(
                  `${topicLabel} จากเพื่อนในบ้าน ${houseName}`,
                  `${topicLabel} from the ${houseName} house`,
                )
              : tr(`${topicLabel} จากเพื่อนในบ้านเดียวกัน`, `${topicLabel} from the same house`)
          }
          posts={topicInHouse}
        />
      ) : null}
      {topicElsewhere.length > 0 ? (
        <ContentCarousel
          title={tr(`${topicLabel} จากเพื่อนต่างบ้าน`, `${topicLabel} from other houses`)}
          posts={topicElsewhere}
        />
      ) : null}
      {character.length > 0 ? (
        <ContentCarousel
          title={
            characterName
              ? tr(`เรื่องอื่น ๆ ของ ${characterName}`, `More from ${characterName}`)
              : tr("เรื่องอื่น ๆ ของเพื่อนคนนี้", "More from this friend")
          }
          posts={character}
        />
      ) : null}
    </section>
  );
}
