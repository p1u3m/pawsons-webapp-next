import type { Lang } from "@/lib/i18n/lang";
import { productImageUrl } from "./images";

export type GalleryImage = { src: string; alt: string };

/**
 * Every picture of a product in order: the main one, then the extra ones. The first picture is
 * described by the product's name; the others by "name รูปที่ N จาก M". A path that cannot be turned
 * into an address is left out. `base` is the Supabase address (the site's own setting by default);
 * `lang` the language of the descriptions.
 */
export function buildGallery(
  title: string,
  mainPath: string | null,
  extraPaths: string[],
  base?: string,
  lang: Lang = "th",
): GalleryImage[] {
  const sources = [mainPath, ...extraPaths]
    .filter((path): path is string => Boolean(path))
    .map((path) => (base === undefined ? productImageUrl(path) : productImageUrl(path, base)))
    .filter((src): src is string => src !== null);
  return sources.map((src, i) => ({
    src,
    alt:
      i === 0
        ? title
        : lang === "en"
          ? `${title}, picture ${i + 1} of ${sources.length}`
          : `${title} รูปที่ ${i + 1} จาก ${sources.length}`,
  }));
}
