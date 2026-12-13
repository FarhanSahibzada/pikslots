import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { OpenAPI } from "@ariadocs/components"
import { getDictionary } from "@/lib/dictionary"
import { isLocale } from "@/lib/i18n"
import { openapi, REFERENCE_BASE } from "@/lib/source"

type Props = { children: React.ReactNode; params: Promise<{ lang: string }> }

export async function generateMetadata({ params }: Pick<Props, "params">): Promise<Metadata> {
  const { lang } = await params
  if (!isLocale(lang)) return {}
  const title = getDictionary(lang).reference.title
  return { title: { default: title, template: `%s · ${title}` } }
}

export default async function ReferenceLayout({ children, params }: Props) {
  const { lang } = await params
  if (!isLocale(lang)) notFound()
  const api = await openapi.parse()
  return (
    <OpenAPI.Root api={api} operationBaseHref={`/${lang}${REFERENCE_BASE}`}>
      {children}
    </OpenAPI.Root>
  )
}
