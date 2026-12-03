import { cookies } from "next/headers";
import { lang as rootLang } from "next/root-params";
import { DEFAULT_LANG, isLang, LANG_COOKIE, translator, type Lang } from "./lang";

/**
 * The language of the page being rendered: the [lang] segment under app/[lang], or the visitor's
 * cookie on the global not-found page, which has no segment.
 */
export async function getLang(): Promise<Lang> {
  let value: string | undefined;
  try {
    value = await rootLang();
  } catch {
    value = undefined;
  }
  return isLang(value) ? value : getRequestLang();
}

/** The page's language and its translator: const { lang, tr } = await getT(). */
export async function getT() {
  const lang = await getLang();
  return { lang, tr: translator(lang) };
}

/** Server Actions and route handlers cannot read the page's segment: they read the cookie. */
export async function getRequestLang(): Promise<Lang> {
  const value = (await cookies()).get(LANG_COOKIE)?.value;
  return isLang(value) ? value : DEFAULT_LANG;
}
