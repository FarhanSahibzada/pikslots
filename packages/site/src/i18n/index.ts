/**
 * Translations. The site uses i18next, with one JSON file per language in ./locales.
 *
 *  - English is the default language and lives at the site root ("/features/").
 *  - Every other language lives under its code ("/ru/features/").
 *
 * In a component or page:
 *
 *   const locale = localeFromUrl(Astro.url);
 *   const t = useTranslations(locale);
 *   <h2>{t('nav.features')}</h2>
 *   <a href={localizePath('/features/', locale)}>…</a>
 *
 * To add a language: add its code to `locales` below, add a locales/<code>.json with the same
 * keys as en.json, and add a folder with that code under src/content/features and
 * src/content/industries. A key that is missing in a language falls back to English.
 */
import i18next, { type TFunction } from 'i18next';
import en from './locales/en.json';
import ru from './locales/ru.json';

export const defaultLocale = 'en';
export const locales = ['en', 'ru'] as const;
export type Locale = (typeof locales)[number];
export type T = TFunction;

/** Names shown in the language switcher, each in its own language. */
export const localeNames: Record<Locale, string> = { en: 'English', ru: 'Русский' };

/**
 * First-visit language detection. A visitor who arrives on an English page is sent to another
 * language when their browser is set to that language, or when their device's time zone is in
 * a region listed here. This runs in the browser (see BaseLayout.astro): it is a best guess
 * from the visitor's settings, not a lookup of their IP address. Once a visitor picks a
 * language with the switcher, their choice is remembered and detection no longer applies.
 */
export const localeDetection: Partial<
  Record<Locale, { languages: string[]; timeZones: string[] }>
> = {
  ru: {
    languages: ['ru'],
    // The time zones of Russia.
    timeZones: [
      'Europe/Kaliningrad',
      'Europe/Moscow',
      'Europe/Kirov',
      'Europe/Volgograd',
      'Europe/Astrakhan',
      'Europe/Saratov',
      'Europe/Ulyanovsk',
      'Europe/Samara',
      'Asia/Yekaterinburg',
      'Asia/Omsk',
      'Asia/Novosibirsk',
      'Asia/Barnaul',
      'Asia/Tomsk',
      'Asia/Novokuznetsk',
      'Asia/Krasnoyarsk',
      'Asia/Irkutsk',
      'Asia/Chita',
      'Asia/Yakutsk',
      'Asia/Khandyga',
      'Asia/Vladivostok',
      'Asia/Ust-Nera',
      'Asia/Magadan',
      'Asia/Sakhalin',
      'Asia/Srednekolymsk',
      'Asia/Kamchatka',
      'Asia/Anadyr',
    ],
  },
};

/** Values for the og:locale meta tag. */
export const ogLocales: Record<Locale, string> = { en: 'en_US', ru: 'ru_RU' };

await i18next.init({
  resources: { en: { translation: en }, ru: { translation: ru } },
  lng: defaultLocale,
  fallbackLng: defaultLocale,
  // Texts are rendered by Astro, which escapes them itself.
  interpolation: { escapeValue: false },
});

const isLocale = (value: string | undefined): value is Locale => locales.includes(value as Locale);

/** A translate function fixed to one language. */
export const useTranslations = (locale: Locale = defaultLocale): T => i18next.getFixedT(locale);

/** The language of a page, read from the first part of its address. */
export function localeFromUrl(url: URL): Locale {
  const first = url.pathname.split('/')[1];
  return isLocale(first) ? first : defaultLocale;
}

/** "/ru/features/" -> "/features/". Paths in the default language are returned unchanged. */
export function stripLocale(pathname: string): string {
  const parts = pathname.split('/');
  if (isLocale(parts[1]) && parts[1] !== defaultLocale) parts.splice(1, 1);
  return parts.join('/') || '/';
}

/**
 * Puts a site path into a language: "/features/" -> "/ru/features/".
 * External links, anchors and paths that are already localized are returned unchanged.
 */
export function localizePath(path: string, locale: Locale): string {
  if (!path.startsWith('/') || locale === defaultLocale) return path;
  if (path === `/${locale}` || path.startsWith(`/${locale}/`)) return path;
  return `/${locale}${path}`;
}

/** The `lang` route parameter for a language: nothing for the default, the code otherwise. */
export const langParam = (locale: Locale) => (locale === defaultLocale ? undefined : locale);

/** getStaticPaths for a page that exists once per language. */
export const localeStaticPaths = () =>
  locales.map((locale) => ({ params: { lang: langParam(locale) } }));
