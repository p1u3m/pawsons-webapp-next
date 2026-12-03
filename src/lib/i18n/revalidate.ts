import { revalidatePath } from "next/cache";
import { LANGS } from "./lang";

/**
 * Every page is built once per language (/th/..., /en/...; the proxy picks one from the
 * visitor's cookie), so a change refreshes both copies. With a type, the path is a route
 * pattern ("/shop/[slug]") and covers every page of that route in both languages.
 */
export function revalidatePage(path: string, type?: "page" | "layout") {
  if (type) {
    revalidatePath(`/[lang]${path === "/" ? "" : path}`, type);
    return;
  }
  for (const lang of LANGS) revalidatePath(`/${lang}${path === "/" ? "" : path}`);
}
