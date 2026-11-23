import { ContentCarousel } from "@/components/content-carousel";
import type { ContentRow } from "@/lib/posts";

/**
 * Under a post, most related first: the same topic told by friends of the same house, the same
 * topic told by friends of other houses (a situation's other versions, or the same category for a
 * quote), then more about the same character. A post shows in the first row that has it, never
 * twice. Each row is a strip to swipe through, in a new order on every load. A row with nothing in
 * it is left out; with nothing at all the whole section is.
 */
export function ContentRelated({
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
  return (
    <section
      aria-labelledby="related-title"
      className="mx-auto mt-14 grid max-w-[920px] gap-8 md:mt-16 md:gap-10"
    >
      <h2 id="related-title" className="text-title md:text-heading">
        เรื่องเล็ก ๆ ที่น่าอ่านต่อ
      </h2>
      {topicInHouse.length > 0 ? (
        <ContentCarousel
          title={
            houseName
              ? `${topicLabel} จากเพื่อนในบ้าน ${houseName}`
              : `${topicLabel} จากเพื่อนในบ้านเดียวกัน`
          }
          posts={topicInHouse}
        />
      ) : null}
      {topicElsewhere.length > 0 ? (
        <ContentCarousel title={`${topicLabel} จากเพื่อนต่างบ้าน`} posts={topicElsewhere} />
      ) : null}
      {character.length > 0 ? (
        <ContentCarousel
          title={
            characterName ? `เรื่องอื่น ๆ ของ ${characterName}` : "เรื่องอื่น ๆ ของเพื่อนคนนี้"
          }
          posts={character}
        />
      ) : null}
    </section>
  );
}
