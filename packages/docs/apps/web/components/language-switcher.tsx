"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Languages } from "lucide-react"
import { cn } from "@ariadocs/components"
import { LOCALE_COOKIE, localeNames, locales, switchLocale } from "@/lib/i18n"
import { useI18n } from "./i18n-provider"

/**
 * Links to the same page in each language. Renders nothing while the docs
 * exist in one language only, so it appears by itself once a second is added.
 */
export function LanguageSwitcher({ className }: { className?: string }) {
  const pathname = usePathname()
  const { locale, t } = useI18n()
  if (locales.length < 2) return null

  return (
    <nav aria-label={t.language.label} className={cn("flex items-center gap-1 text-[13px]", className)}>
      <Languages className="text-muted-foreground mr-1 size-3.5" aria-hidden />
      {locales.map((code) => (
        <Link
          key={code}
          href={switchLocale(pathname, code)}
          hrefLang={code}
          lang={code}
          data-language={code}
          aria-current={code === locale ? "true" : undefined}
          // Remembered so links without a language code (see LocaleRedirect) keep the reader's choice.
          onClick={() => {
            document.cookie = `${LOCALE_COOKIE}=${code}; path=/; max-age=31536000; samesite=lax`
          }}
          className={cn(
            "px-1.5 py-0.5 transition-colors",
            code === locale ? "bg-muted text-foreground font-medium" : "text-muted-foreground hover:text-foreground"
          )}
        >
          {localeNames[code]}
        </Link>
      ))}
    </nav>
  )
}
