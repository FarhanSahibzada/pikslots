import type { Metadata } from "next"
import { defaultLocale } from "@/lib/i18n"
import { site } from "@/lib/site"

/* The root layout of URLs without a language code. They only redirect; see LocaleRedirect. */

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: `${site.name} Docs`,
  robots: { index: false, follow: true },
}

export default function RedirectLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang={defaultLocale}>
      <body>{children}</body>
    </html>
  )
}
