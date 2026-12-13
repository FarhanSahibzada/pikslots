import en from "@/dictionaries/en.json"
import { defaultLocale, type Locale } from "./i18n"

/** Every short text of the site outside the MDX pages. `dictionaries/en.json` is the source of truth. */
export type Dictionary = typeof en

type DeepPartial<T> = { [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K] }

/**
 * One entry per language. English is complete; other languages may leave keys
 * out, and those fall back to English.
 *
 *   import ru from "@/dictionaries/ru.json"
 *   const dictionaries = { en, ru }
 */
const dictionaries: Record<Locale, DeepPartial<Dictionary>> = {
  en,
}

function merge<T>(base: T, override: DeepPartial<T> | undefined): T {
  if (override === undefined) return base
  const result = { ...base } as Record<string, unknown>
  for (const [key, value] of Object.entries(override)) {
    const current = result[key]
    result[key] =
      typeof value === "object" && value !== null && typeof current === "object" && current !== null
        ? merge(current, value as DeepPartial<typeof current>)
        : (value ?? current)
  }
  return result as T
}

const cache = new Map<Locale, Dictionary>()

export function getDictionary(locale: Locale): Dictionary {
  let dictionary = cache.get(locale)
  if (dictionary === undefined) {
    dictionary = locale === defaultLocale ? en : merge(en, dictionaries[locale])
    cache.set(locale, dictionary)
  }
  return dictionary
}

/** Fill `{name}` placeholders: format("Hello {name}", { name: "Ada" }). */
export function format(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match))
}
