import { ProductCard } from "@/components/shop/product-card";
import { getT } from "@/lib/i18n/server";
import type { ProductRow } from "@/lib/shop/types";

/** "สินค้าอื่นที่น่าสนใจ": a short row of other products under a product page. Nothing when there are none. */
export async function RecommendedProducts({ products }: { products: ProductRow[] }) {
  if (products.length === 0) return null;
  const { tr } = await getT();
  return (
    <section aria-labelledby="recommended" className="mx-auto mt-14 grid max-w-[920px] gap-4">
      <h2 id="recommended" className="text-title">
        {tr("สินค้าอื่นที่น่าสนใจ", "You might also like")}
      </h2>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        {products.map((product) => (
          <li key={product.slug} className="min-w-0">
            <ProductCard product={product} />
          </li>
        ))}
      </ul>
    </section>
  );
}
