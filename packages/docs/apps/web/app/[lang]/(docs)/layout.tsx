import { notFound } from "next/navigation"
import { DocsSidebar } from "@/components/docs-sidebar"
import { isLocale } from "@/lib/i18n"
import { getSidebar } from "@/lib/navigation"

export default async function DocsLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params
  if (!isLocale(lang)) notFound()
  const items = await getSidebar(lang)

  return (
    <div className="lg:grid lg:grid-cols-[18rem_minmax(0,1fr)]">
      <DocsSidebar items={items} />
      <div className="min-w-0">{children}</div>
    </div>
  )
}
