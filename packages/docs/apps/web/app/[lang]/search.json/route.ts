import { isLocale, locales } from "@/lib/i18n"
import { getSearchIndex } from "@/lib/search-index"

// The search index of one language, as a static file: /en/search.json.
// The search dialog downloads it the first time it is opened, so pages don't carry it.
export const dynamic = "force-static"
export const dynamicParams = false

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }))
}

export async function GET(_request: Request, { params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params
  return Response.json(isLocale(lang) ? await getSearchIndex(lang) : [])
}
