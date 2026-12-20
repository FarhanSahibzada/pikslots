/** Umami's own documentation, linked from the integration. */
export const UMAMI_DOCS = {
	addWebsite: 'https://umami.is/docs/add-a-website',
	collectData: 'https://umami.is/docs/collect-data',
	trackEvents: 'https://umami.is/docs/track-events',
	selfHost: 'https://umami.is/docs/install',
	adBlockers: 'https://umami.is/docs/bypass-ad-blockers'
} as const;

export const UMAMI_CLOUD_SCRIPT_URL = 'https://cloud.umami.is/script.js';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** The API has the final say; this only spares a round trip for an obvious typo. */
export function isUmamiWebsiteId(value: string): boolean {
	return UUID.test(value.trim());
}

export function isHttpsUrl(value: string): boolean {
	return value.trim().startsWith('https://');
}
