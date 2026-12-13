/**
 * Languages of the docs site.
 *
 * Every URL starts with a language code: `/en/docs/...`, later `/ru/docs/...`.
 * A URL without one (`/`, `/docs/...`) is a small static page that sends the reader to
 * their language: see components/locale-redirect.tsx.
 * To add a language, follow `contents/en/guides/translating-the-docs.mdx`. In short:
 *
 *   1. Add its code to `locales` and its name to `localeNames` below.
 *   2. Copy `dictionaries/en.json` to `dictionaries/<code>.json`, translate it,
 *      and register it in `lib/dictionary.ts`.
 *   3. Create `contents/<code>/` and translate pages into it one at a time.
 *      A page that has no translation yet shows the English text with a notice.
 */
export const locales = ["en"] as const

export type Locale = (typeof locales)[number]

export const defaultLocale: Locale = "en"

/** Names shown in the language switcher, each written in its own language. */
export const localeNames: Record<Locale, string> = {
  en: "English",
}

/** Cookie the language switcher sets, so a reader's choice wins over their browser settings. */
export const LOCALE_COOKIE = "docs-locale"

export function isLocale(value: string | undefined): value is Locale {
  return value !== undefined && (locales as readonly string[]).includes(value)
}

/** "/docs/intro" → "/en/docs/intro". External links and anchors are returned unchanged. */
export function localizeHref(href: string, locale: Locale): string {
  if (!href.startsWith("/")) return href
  const [first] = href.split("/").filter(Boolean)
  if (isLocale(first)) return href
  return href === "/" ? `/${locale}` : `/${locale}${href}`
}

/** "/en/docs/intro" → { locale: "en", path: "/docs/intro" }. */
export function splitLocale(pathname: string): { locale: Locale; path: string } {
  const [first, ...rest] = pathname.split("/").filter(Boolean)
  if (isLocale(first)) return { locale: first, path: `/${rest.join("/")}` }
  return { locale: defaultLocale, path: pathname === "" ? "/" : pathname }
}

/** The same page in another language: "/en/docs/intro" → "/ru/docs/intro". */
export function switchLocale(pathname: string, locale: Locale): string {
  return localizeHref(splitLocale(pathname).path, locale)
}
