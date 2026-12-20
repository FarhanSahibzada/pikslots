const HAS_SCHEME = /^[a-z][a-z0-9+.-]*:/i;

/**
 * A link a business typed in (its website, socials, terms, redirect), made safe to
 * put in an `href` or assign to `location`: only http and https links come back.
 * Anything else, such as `javascript:` or `data:`, gives undefined, so it can never
 * run on the booking page. A link without a scheme ("example.com") gets https.
 */
export function safeExternalUrl(value: string | null | undefined): string | undefined {
  const trimmed = value?.trim();
  if (!trimmed) return undefined;
  // A path on its own is not a link to anywhere else.
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return undefined;

  const candidate =
    HAS_SCHEME.test(trimmed) || trimmed.startsWith('//') ? trimmed : `https://${trimmed}`;

  let url: URL;
  try {
    url = new URL(candidate, 'https://invalid.invalid');
  } catch {
    return undefined;
  }

  if (url.protocol !== 'https:' && url.protocol !== 'http:') return undefined;
  if (url.hostname === 'invalid.invalid') return undefined;
  return url.href;
}
