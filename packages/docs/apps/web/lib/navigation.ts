import fs from "node:fs"
import path from "node:path"
import type { NavItem } from "@ariadocs/core"
import { getDictionary } from "./dictionary"
import { defaultLocale, type Locale } from "./i18n"
import { contentDir, DOCS_BASE, getDocs, hasContent, openapi, REFERENCE_BASE } from "./source"
import { site } from "./site"

/** Prefix every relative href in a tree, e.g. "/intro" → "/en/docs/intro" ("/" → "/en/docs"). */
export function withBase(items: NavItem[], base: string): NavItem[] {
  return items.map((item) => ({
    ...item,
    href: item.href === "/" ? base : `${base}${item.href}`,
    items: withBase(item.items, base),
  }))
}

/** Every visible page link in order, folders flattened. */
export function flattenLinks(items: NavItem[]): NavItem[] {
  return items.flatMap((item) => {
    if (!item.nav) return []
    if (item.items.length > 0) return flattenLinks(item.items)
    return [item]
  })
}

export interface PageLink {
  title: string
  href: string
}

/** Previous and next pages around `href`, in sidebar order. */
export function getNeighbours(items: NavItem[], href: string): { previous?: PageLink; next?: PageLink } {
  const links = flattenLinks(items)
  const index = links.findIndex((link) => link.href === href)
  if (index === -1) return {}
  const pick = (item?: NavItem) => (item === undefined ? undefined : { title: item.title, href: item.href })
  return { previous: pick(links[index - 1]), next: pick(links[index + 1]) }
}

/** GitHub URL of the MDX file behind a slug, in the given language's folder. */
export function getEditUrl(locale: Locale, slug: string): string | undefined {
  const dir = contentDir(locale)
  const normalized = slug === "" ? "index" : slug
  for (const file of [`${normalized}.mdx`, `${normalized}/index.mdx`]) {
    if (fs.existsSync(path.join(/* turbopackIgnore: true */ process.cwd(), dir, file))) {
      return `${site.editBase}/${dir}/${file}`
    }
  }
  return undefined
}

function collectTitles(items: NavItem[], titles = new Map<string, string>()): Map<string, string> {
  for (const item of items) {
    titles.set(item.href, item.title)
    collectTitles(item.items, titles)
  }
  return titles
}

function retitle(items: NavItem[], titles: Map<string, string>): NavItem[] {
  return items.map((item) => ({
    ...item,
    title: titles.get(item.href) ?? item.title,
    items: retitle(item.items, titles),
  }))
}

/**
 * The docs tree for a language.
 *
 * The English tree decides which pages exist and their order. A translation
 * only supplies titles, so a half-translated language still lists every page
 * (untranslated ones open in English).
 */
export async function getDocsNavigation(locale: Locale): Promise<NavItem[]> {
  const base = await getDocs(defaultLocale).getNavigation()
  const prefix = `/${locale}${DOCS_BASE}`
  if (locale === defaultLocale || !hasContent(locale)) return withBase(base, prefix)

  const translated = await getDocs(locale).getNavigation()
  return withBase(retitle(base, collectTitles(translated)), prefix)
}

export async function getReferenceNavigation(locale: Locale): Promise<NavItem[]> {
  const dictionary = getDictionary(locale)
  const prefix = `/${locale}${REFERENCE_BASE}`
  const tags = await openapi.getNavigation({
    getOperationHref: (operation) => `${prefix}/${operation.id}`,
    getTagHref: (tag) => `${prefix}#${tag.id}`,
  })
  const link = (title: string, href: string): NavItem => ({ title, href, nav: true, props: {}, items: [] })
  return [
    link(dictionary.reference.overview, prefix),
    ...tags,
    link(dictionary.reference.schemas, `${prefix}/schemas`),
  ]
}

/** The one sidebar shared by the guides and the API reference. */
export async function getSidebar(locale: Locale): Promise<NavItem[]> {
  const dictionary = getDictionary(locale)
  const [docsNav, referenceNav] = await Promise.all([getDocsNavigation(locale), getReferenceNavigation(locale)])

  // Top-level folders are the sidebar sections. The root page (the introduction)
  // has no folder, so it is listed first in the first section.
  const sections = docsNav.filter((item) => item.items.length > 0)
  const rootPages = docsNav.filter((item) => item.items.length === 0)
  const [first, ...rest] = sections
  const docsSections =
    first === undefined ? rootPages : [{ ...first, items: [...rootPages, ...first.items] }, ...rest]

  return [
    ...docsSections,
    { title: dictionary.nav.apiReference, href: "#api-reference", nav: true, props: {}, items: referenceNav },
  ]
}
