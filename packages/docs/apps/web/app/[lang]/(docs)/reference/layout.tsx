import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { OpenAPI } from "@ariadocs/components"
import type { APISpec } from "@ariadocs/openapi"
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
  // OpenAPI.Root hands `api` to the browser. Pages pass the operation or schema they render
  // themselves, so the shared copy only needs what the parts look up: servers, security and
  // tag titles. Sending the whole spec would add ~350 kB to every reference page.
  const shared: APISpec = {
    ...api,
    operations: [],
    paths: {},
    webhooks: [],
    schemas: {},
    raw: undefined,
    tags: api.tags.map((tag) => ({ ...tag, operations: [] })),
  }
  return (
    <OpenAPI.Root api={shared} operationBaseHref={`/${lang}${REFERENCE_BASE}`}>
      {children}
    </OpenAPI.Root>
  )
}
