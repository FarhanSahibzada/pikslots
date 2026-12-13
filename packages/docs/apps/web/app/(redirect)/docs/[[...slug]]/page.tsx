import type { Metadata } from "next"
import { LocaleRedirect } from "@/components/locale-redirect"
import { defaultLocale } from "@/lib/i18n"
import { DOCS_BASE, getDocs } from "@/lib/source"
import { site } from "@/lib/site"

/* `/docs/...` → `/en/docs/...` (or the reader's language). Links from outside the docs,
   such as the marketing site's, use these URLs so they never have to choose a language. */

type Props = { params: Promise<{ slug?: string[] }> }

const toPath = (slug: string[] = []) => `${DOCS_BASE}/${slug.map((part) => `${part}/`).join("")}`

export default async function DocsRedirect({ params }: Props) {
  return <LocaleRedirect path={toPath((await params).slug)} />
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { alternates: { canonical: `${site.url}/${defaultLocale}${toPath((await params).slug)}` } }
}

export async function generateStaticParams() {
  const paths = await getDocs(defaultLocale).getPagePaths()
  return paths.map((path) => ({ slug: path.split("/").filter(Boolean) }))
}

export const dynamicParams = false
