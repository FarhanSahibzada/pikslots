import type { Metadata } from "next"
import { LocaleRedirect } from "@/components/locale-redirect"
import { defaultLocale } from "@/lib/i18n"
import { openapi, REFERENCE_BASE } from "@/lib/source"
import { site } from "@/lib/site"

/* `/reference/...` → `/en/reference/...` (or the reader's language). */

type Props = { params: Promise<{ slug?: string[] }> }

const toPath = (slug: string[] = []) => `${REFERENCE_BASE}/${slug.map((part) => `${part}/`).join("")}`

export default async function ReferenceRedirect({ params }: Props) {
  return <LocaleRedirect path={toPath((await params).slug)} />
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { alternates: { canonical: `${site.url}/${defaultLocale}${toPath((await params).slug)}` } }
}

export async function generateStaticParams() {
  const operations = await openapi.getPagePaths()
  return [{ slug: [] }, { slug: ["schemas"] }, ...operations.map((path) => ({ slug: [path.slice(1)] }))]
}

export const dynamicParams = false
