import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FriendFace, characterHref } from "@/components/character-ui";
import { BackButton } from "@/components/paper-ui";
import { PicturePlaceholder } from "@/components/picture-placeholder";
import { AddToCart } from "@/components/shop/add-to-cart";
import { FloatingCartLink } from "@/components/shop/cart-link";
import { ProductGallery } from "@/components/shop/product-gallery";
import { RecommendedProducts } from "@/components/shop/recommended-products";
import { getCharacter } from "@/lib/data";
import { productImageUrl } from "@/lib/shop/images";
import { kindLabel } from "@/lib/shop/kinds";
import { formatBaht } from "@/lib/shop/money";
import { buildGallery } from "@/lib/shop/gallery";
import { getProduct, getProductImagePaths, getProducts } from "@/lib/shop/products";
import { pickRecommended } from "@/lib/shop/recommend";
import { getT } from "@/lib/i18n/server";

// New products appear without a rebuild: unknown slugs render on demand, then are cached.
export const revalidate = 300;

export async function generateStaticParams() {
  return (await getProducts()).map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const product = await getProduct((await params).slug, (await getT()).lang);
  return { title: product ? product.title.slice(0, 60) : "Shop" };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { lang, tr } = await getT();
  const product = await getProduct((await params).slug, lang);
  if (!product) notFound();
  const [all, extraPaths] = await Promise.all([
    getProducts(lang),
    getProductImagePaths(product.slug),
  ]);
  const recommended = pickRecommended(product, all);
  const gallery = buildGallery(product.title, product.image_path, extraPaths, undefined, lang);

  const c = product.character_type ? getCharacter(product.character_type) : undefined;
  const src = productImageUrl(product.image_path);
  const pill = "rounded-full bg-paper-soft px-3 py-1 text-body-sm font-semibold text-ink-soft";

  return (
    <div className="wrap page-top pb-16">
      <BackButton href="/shop" label={tr("กลับไปร้านค้า", "Back to the shop")} />
      <FloatingCartLink />
      <article className="mx-auto grid max-w-[920px] items-start gap-8 md:grid-cols-[minmax(0,380px)_1fr] md:gap-14">
        {gallery.length >= 2 ? (
          <ProductGallery images={gallery} />
        ) : (
          <div className="relative aspect-square overflow-hidden rounded-card-sm bg-paper-soft">
            {src ? (
              <Image
                src={src}
                alt=""
                fill
                preload
                sizes="(max-width: 767px) 92vw, 380px"
                className="object-cover"
              />
            ) : (
              <PicturePlaceholder />
            )}
          </div>
        )}
        <div className="grid gap-4">
          <div className="flex flex-wrap gap-2">
            <span className={pill}>{kindLabel(product.kind, lang)}</span>
            {product.is_test ? (
              <span className={pill}>{tr("สินค้าทดสอบ", "Test product")}</span>
            ) : null}
          </div>
          <h1 className="text-[clamp(28px,3.6vw,40px)] leading-[1.25] text-balance">
            {product.title}
          </h1>
          <p className="text-title font-bold">{formatBaht(product.price_satang)}</p>
          {product.description ? (
            <p className="text-body text-ink-soft text-pretty">{product.description}</p>
          ) : null}
          {product.stock_qty > 0 && product.stock_qty <= 5 ? (
            <p className="text-body-sm font-semibold text-amber-ink">
              {tr(`เหลืออีก ${product.stock_qty} ชิ้น`, `Only ${product.stock_qty} left`)}
            </p>
          ) : null}
          <AddToCart slug={product.slug} stock={product.stock_qty} />
          {c ? (
            <Link
              href={characterHref(c)}
              className="mt-2 inline-flex min-h-11 items-center gap-3 justify-self-start rounded-full bg-cream py-1.5 pr-4 pl-1.5 text-body-sm font-semibold press-card [--depth:3px]"
            >
              <FriendFace type={c.type} className="w-9 rounded-full" />
              <span lang="en">{c.name}</span>
              <span className="text-ink-muted">{c.type}</span>
            </Link>
          ) : null}
        </div>
      </article>
      <RecommendedProducts products={recommended} />
    </div>
  );
}
