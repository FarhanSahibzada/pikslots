/**
 * Single source of truth for site-wide settings: name, links and navigation.
 * Change a value here and every page, meta tag, JSON-LD block and llms.txt picks it up.
 * Texts (tagline, descriptions, menu labels) are in src/i18n/locales/*.json.
 */

const GITHUB_REPO = 'https://github.com/AfaqJaved/pikslots';

export const site = {
  name: 'Pikslots',
  license: 'MIT',
  links: {
    github: GITHUB_REPO,
    docs: `${GITHUB_REPO}/tree/main/docs`,
    issues: `${GITHUB_REPO}/issues`,
    license: 'https://opensource.org/licenses/MIT',
    contributing: `${GITHUB_REPO}#-contributing`,
    quickStart: '/open-source/#quick-start',
    /**
     * URL of a hosted dashboard, e.g. 'https://app.pikslots.com'.
     * Leave empty to hide the "Sign in" link in the header.
     */
    app: '',
  },
  /**
   * Umami analytics. The script is only added to production builds. The events it records are
   * listed in src/scripts/analytics.ts. Leave `websiteId` empty to switch analytics off.
   */
  analytics: {
    src: 'https://analytics.afaqjaved.com/script.js',
    websiteId: '50038c6f-3d7d-4cfd-abdd-4c7139f00ab3',
  },
} as const;

export interface NavItem {
  /** Translation key of the label, e.g. "nav.features". */
  key: string;
  /** Path in the default language. Components put it into the page's language. */
  href: string;
}

export const mainNav: NavItem[] = [
  { key: 'nav.features', href: '/features/' },
  { key: 'nav.solutions', href: '/for/' },
  { key: 'nav.integrations', href: '/integrations/' },
  { key: 'nav.openSource', href: '/open-source/' },
  { key: 'nav.contributors', href: '/contributors/' },
  { key: 'nav.faq', href: '/faq/' },
];

/** Builds an absolute URL on the configured site origin. */
export function absoluteUrl(path: string): string {
  return new URL(path, import.meta.env.SITE).toString();
}
