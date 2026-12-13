"use client"

import Link from "next/link"
import { useI18n } from "@/components/i18n-provider"

export default function NotFound() {
  const { t, href } = useI18n()
  return (
    <div data-not-found className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">
      <p className="flex items-center gap-2 font-mono text-[11px] font-medium tracking-[0.14em] text-[var(--brand)] uppercase">
        <span className="size-1.5 bg-[var(--amber)]" aria-hidden />
        {t.notFound.code}
      </p>
      <h1 className="font-display mt-4 text-4xl font-semibold tracking-tight">{t.notFound.title}</h1>
      <p className="text-muted-foreground mt-3">{t.notFound.description}</p>
      <Link href={href("/docs")} className="bg-primary text-primary-foreground mt-8 px-4 py-2 text-sm font-medium">
        {t.notFound.back}
      </Link>
    </div>
  )
}
