/**
 * The review page on the business's booking page host, e.g.
 * `https://joes.pikslots.com/review?token=…`.
 *
 * Booking pages live on `{slug}.{root domain}`, and the dashboard on
 * `app.{root domain}` (see the UI's tenant-host.ts). FRONTEND_PUBLIC_URL is the
 * dashboard's URL, or the bare root domain in development, so the slug replaces
 * a leading `app.` or is put in front of the host.
 */
export function buildReviewPageUrl(
  frontendPublicUrl: string,
  businessSlug: string,
  token: string,
): string {
  const url = new URL(frontendPublicUrl);
  const rootHost = url.hostname.replace(/^app\./, '');
  url.hostname = `${businessSlug}.${rootHost}`;
  url.pathname = '/review';
  url.search = new URLSearchParams({ token }).toString();
  url.hash = '';
  return url.toString();
}
