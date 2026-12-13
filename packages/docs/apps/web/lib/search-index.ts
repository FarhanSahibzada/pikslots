import type { NavItem } from "@ariadocs/core"
import { isMdxNotFound } from "@ariadocs/mdx"
import { getOperationTitle } from "@ariadocs/openapi"
import { getDictionary } from "./dictionary"
import { defaultLocale, type Locale } from "./i18n"
import { getSidebar } from "./navigation"
import { DOCS_BASE, getDocs, hasContent, openapi, REFERENCE_BASE } from "./source"

export interface SearchEntry {
  title: string
  href: string
  section: string
  /** Parent page or folder; for endpoints, the method and path. */
  group?: string
  badge?: string
  /** Extra text that matches but isn't shown, e.g. the page description. */
  keywords?: string
  /** "page" entries rank above "heading" entries. */
  kind: "page" | "heading" | "endpoint"
}

interface PageRef {
  item: NavItem
  section: string
  group?: string
}

function collectPages(items: NavItem[], section: string, group?: string): PageRef[] {
  return items.flatMap((item) => {
    if (!item.nav) return []
    if (item.items.length > 0) return collectPages(item.items, section, item.title)
    if (item.badge !== undefined) return [] // endpoints are added below with richer data
    return [{ item, section, group }]
  })
}

/** Description and second-level headings of an MDX page, in the language's text when it is translated. */
async function describePage(locale: Locale, href: string) {
  const prefix = `/${locale}${DOCS_BASE}`
  if (href !== prefix && !href.startsWith(`${prefix}/`)) return undefined
  const slug = href.slice(prefix.length + 1)

  for (const candidate of locale === defaultLocale || !hasContent(locale) ? [defaultLocale] : [locale, defaultLocale]) {
    const source = getDocs(candidate)
    try {
      const [frontmatter, toc] = await Promise.all([
        source.getFrontmatter<{ description?: string }>({ slug }),
        source.getToc({ slug }),
      ])
      return { description: frontmatter.description, headings: toc.filter((heading) => heading.depth === 2) }
    } catch (error) {
      if (!isMdxNotFound(error)) throw error
    }
  }
  return undefined
}

/** Built at build time (every route is static) and handed to the client search dialog. */
export async function getSearchIndex(locale: Locale): Promise<SearchEntry[]> {
  const dictionary = getDictionary(locale)
  const [sidebar, api] = await Promise.all([getSidebar(locale), openapi.parse()])
  const pages = sidebar.flatMap((section) => collectPages(section.items, section.title))

  const entries = await Promise.all(
    pages.map(async ({ item, section, group }): Promise<SearchEntry[]> => {
      const details = await describePage(locale, item.href)
      return [
        { title: item.title, href: item.href, section, group, keywords: details?.description, kind: "page" },
        ...(details?.headings ?? []).map(
          (heading): SearchEntry => ({
            title: heading.value,
            href: `${item.href}${heading.href}`,
            section,
            group: item.title,
            kind: "heading",
          })
        ),
      ]
    })
  )

  return [
    ...entries.flat(),
    ...api.operations.map(
      (operation): SearchEntry => ({
        title: getOperationTitle(operation),
        href: `/${locale}${REFERENCE_BASE}/${operation.id}`,
        section: dictionary.nav.apiReference,
        group: `${operation.method.toUpperCase()} ${operation.path}`,
        badge: operation.method,
        keywords: [operation.operationId, ...operation.tags].join(" "),
        kind: "endpoint",
      })
    ),
  ]
}
