import { ProductCard } from "@/components/shop/product-card";
import type { ProductRow } from "@/lib/shop/types";

/** "สินค้าอื่นที่น่าสนใจ": a short row of other products under a product page. Nothing when there are none. */
export function RecommendedProducts({ products }: { products: ProductRow[] }) {
  if (products.length === 0) return null;
  return (
    <section aria-labelledby="recommended" className="mx-auto mt-14 grid max-w-[920px] gap-4">
      <h2 id="recommended" className="text-title">
        สินค้าอื่นที่น่าสนใจ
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
