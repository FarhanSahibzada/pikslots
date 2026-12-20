/**
 * Web analytics for the business's public booking page. The business brings its own
 * Umami website: an empty `websiteId` means analytics are off.
 */
export interface BusinessUmamiAnalytics {
  /** The Umami website ID (a UUID), shown in Umami under Settings → Websites. */
  websiteId: string;
  /** The Umami tracker script. Empty means Umami Cloud ({@link UMAMI_CLOUD_SCRIPT_URL}). */
  scriptUrl: string;
}

export interface BusinessAnalytics {
  umami: BusinessUmamiAnalytics;
}

export const UMAMI_CLOUD_SCRIPT_URL = 'https://cloud.umami.is/script.js';

export const DEFAULT_BUSINESS_ANALYTICS: BusinessAnalytics = {
  umami: { websiteId: '', scriptUrl: '' },
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUmamiWebsiteId(value: string): boolean {
  return UUID.test(value);
}

/**
 * The tracker script that would load for these settings, or null when it may not load.
 *
 * The script runs on the business's booking page, which is served from the platform's
 * own domain, so only https scripts on hosts the platform allows (`allowedHosts`, e.g.
 * "cloud.umami.is") are accepted. An empty `scriptUrl` means Umami Cloud.
 */
export function resolveUmamiScriptUrl(
  scriptUrl: string,
  allowedHosts: readonly string[],
): string | null {
  const candidate = scriptUrl.trim() || UMAMI_CLOUD_SCRIPT_URL;

  let url: URL;
  try {
    url = new URL(candidate);
  } catch {
    return null;
  }

  if (url.protocol !== 'https:') return null;
  if (url.username || url.password) return null;
  if (!url.pathname.endsWith('.js')) return null;

  const hosts = allowedHosts.map((host) => host.trim().toLowerCase()).filter(Boolean);
  if (!hosts.includes(url.host.toLowerCase())) return null;

  return url.href;
}

/**
 * What the public booking page receives: the website ID and the script to load, or both
 * empty when analytics are off or the script is no longer allowed.
 */
export function publicBusinessAnalytics(
  analytics: BusinessAnalytics,
  allowedHosts: readonly string[],
): BusinessAnalytics {
  const websiteId = analytics.umami.websiteId.trim();
  const scriptUrl = isUmamiWebsiteId(websiteId)
    ? resolveUmamiScriptUrl(analytics.umami.scriptUrl, allowedHosts)
    : null;

  return scriptUrl
    ? { umami: { websiteId, scriptUrl } }
    : { umami: { websiteId: '', scriptUrl: '' } };
}
