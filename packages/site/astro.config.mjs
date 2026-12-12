// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// The public origin of the site. Canonical URLs, the sitemap, robots.txt, Open Graph tags and
// llms.txt are all derived from it, so set SITE_URL in the build environment when it differs.
const SITE_URL = process.env.SITE_URL ?? 'https://pikslots.com';

export default defineConfig({
  site: SITE_URL,
  output: 'static',
  trailingSlash: 'always',
  // Keep whitespace between inline elements exactly as written in the templates.
  compressHTML: true,
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  // The whole stylesheet is small, so it is inlined into each page: no render-blocking request.
  build: { inlineStylesheets: 'always' },
  // Languages are defined in src/i18n/index.ts. The sitemap lists every page with its
  // translations so search engines can pair them up.
  integrations: [sitemap({ i18n: { defaultLocale: 'en', locales: { en: 'en', ru: 'ru' } } })],
  // Contributor avatars are fetched from GitHub and optimized at build time.
  image: { domains: ['avatars.githubusercontent.com'] },
  vite: {
    plugins: [tailwindcss()],
  },
  // Fonts are downloaded at build time and self-hosted: no third-party font requests at runtime.
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: 'Bricolage Grotesque',
      cssVariable: '--font-bricolage',
      weights: ['400 800'],
      fallbacks: ['ui-sans-serif', 'system-ui', 'sans-serif'],
    },
    {
      provider: fontProviders.fontsource(),
      name: 'Inter',
      cssVariable: '--font-inter',
      // Inter also sets headings in Russian (see global.css), hence the heavier weight.
      weights: ['400 800'],
      subsets: ['latin', 'cyrillic'],
      fallbacks: ['ui-sans-serif', 'system-ui', 'sans-serif'],
    },
    {
      provider: fontProviders.fontsource(),
      name: 'Fira Code',
      cssVariable: '--font-fira-code',
      weights: ['400 600'],
      subsets: ['latin', 'cyrillic'],
      fallbacks: ['ui-monospace', 'SFMono-Regular', 'monospace'],
    },
  ],
});
