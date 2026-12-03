import { ArrowUpRightIcon } from "@phosphor-icons/react/dist/ssr";
import { ContentCard } from "@/components/content-card";
import { ChipLink, SectionTitle } from "@/components/paper-ui";
import { ProductCard } from "@/components/shop/product-card";
import type { ContentRow } from "@/lib/posts";
import type { ProductRow } from "@/lib/shop/types";
import { getT } from "@/lib/i18n/server";

const list = "grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4";

/**
 * The stories and the products of one character, a short row each under the profile.
 * A row with nothing in it is left out; with nothing at all the whole section is.
 */
export async function CharacterRelated({
  name,
  type,
  posts,
  products,
}: {
  name: string;
  type: string;
  posts: ContentRow[];
  products: ProductRow[];
}) {
  if (posts.length === 0 && products.length === 0) return null;
  const query = `character=${type}`;
  const { tr } = await getT();
  return (
    <section aria-labelledby="related-title" className="grid gap-8 pb-12 md:gap-10 md:pb-16">
      <SectionTitle id="related-title">
        {tr(`เรื่องราวและของจาก ${name}`, `Stories and things from ${name}`)}
      </SectionTitle>
      {posts.length > 0 ? (
        <div className="grid gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-title">{tr(`เรื่องเล่าของ ${name}`, `Stories about ${name}`)}</h3>
            <ChipLink href={`/contents?${query}`}>
              {tr("ดูทั้งหมด", "See all")}
              <ArrowUpRightIcon size={16} aria-hidden="true" />
            </ChipLink>
          </div>
          <ul className={list}>
            {posts.map((post) => (
              <li key={post.id} className="min-w-0">
                <ContentCard post={post} />
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {products.length > 0 ? (
        <div className="grid gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-title">{tr(`พา ${name} กลับบ้าน`, `Take ${name} home`)}</h3>
            <ChipLink href={`/shop?${query}`}>
              {tr("ดูทั้งหมด", "See all")}
              <ArrowUpRightIcon size={16} aria-hidden="true" />
            </ChipLink>
          </div>
          <ul className={list}>
            {products.map((product) => (
              <li key={product.slug} className="min-w-0">
                <ProductCard product={product} />
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
