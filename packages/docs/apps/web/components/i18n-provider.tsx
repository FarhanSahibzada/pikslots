"use client"

import { createContext, useContext, type ReactNode } from "react"
import type { Dictionary } from "@/lib/dictionary"
import { localizeHref, type Locale } from "@/lib/i18n"

interface I18n {
  locale: Locale
  t: Dictionary
}

const I18nContext = createContext<I18n | null>(null)

/** Gives Client Components the page's language and its dictionary. Set once in app/[lang]/layout.tsx. */
export function I18nProvider({ locale, dictionary, children }: { locale: Locale; dictionary: Dictionary; children: ReactNode }) {
  return <I18nContext.Provider value={{ locale, t: dictionary }}>{children}</I18nContext.Provider>
}

export function useI18n() {
  const value = useContext(I18nContext)
  if (value === null) throw new Error("useI18n must be used inside <I18nProvider>")
  return { ...value, href: (path: string) => localizeHref(path, value.locale) }
}
