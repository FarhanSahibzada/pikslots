import { NextResponse, type NextRequest } from "next/server"
import { defaultLocale, isLocale, locales, type Locale } from "@/lib/i18n"

/** Cookie the language switcher sets, so a visitor's choice wins over their browser settings. */
const LOCALE_COOKIE = "docs-locale"

/** The first language in `Accept-Language` that the docs are available in. */
function fromAcceptLanguage(header: string | null): Locale | undefined {
  if (header === null) return undefined
  const preferred = header
    .split(",")
    .map((part) => {
      const [tag = "", quality] = part.trim().split(";q=")
      return { language: tag.split("-")[0]?.toLowerCase() ?? "", quality: quality === undefined ? 1 : Number(quality) }
    })
    .sort((a, b) => b.quality - a.quality)
  for (const { language } of preferred) {
    if (isLocale(language)) return language
  }
  return undefined
}

/**
 * Every page lives under a language code (`/en/docs/...`). A request without one,
 * such as `/` or an old `/docs/...` link, is redirected to the visitor's language.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const [first] = pathname.split("/").filter(Boolean)
  if (isLocale(first)) return

  const saved = request.cookies.get(LOCALE_COOKIE)?.value
  const locale =
    locales.length === 1
      ? defaultLocale
      : isLocale(saved)
        ? saved
        : (fromAcceptLanguage(request.headers.get("accept-language")) ?? defaultLocale)

  const url = request.nextUrl.clone()
  url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`
  return NextResponse.redirect(url)
}

export const config = {
  // Skip Next.js internals and files (anything with a dot: icon.svg, llms.txt, images).
  matcher: ["/((?!_next/|.*\\..*).*)"],
}
