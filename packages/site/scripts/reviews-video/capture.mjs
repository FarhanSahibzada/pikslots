/**
 * The review email for the reviews video, rendered from the API's template with demo values.
 * The other screens come from ../capture-reviews.mjs.
 *
 *   node scripts/reviews-video/capture.mjs   (from packages/site; the app need not run)
 *
 * Output: src/assets/reviews/raw/email-light.png
 */
import { readFile, readdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const site = join(here, '..', '..');
const { chromium } = createRequire(join(site, '..', 'ui', 'package.json'))('@playwright/test');

const root = join(site, '..', '..');
const store = join(root, 'node_modules', '.bun');
const handlebarsDir = (await readdir(store)).find((name) => name.startsWith('handlebars@'));
const Handlebars = createRequire(join(store, handlebarsDir, 'node_modules', 'handlebars', 'x.js'))(
  'handlebars',
);

const outDir = join(site, 'src', 'assets', 'reviews', 'raw');
const templates = join(root, 'packages', 'api', 'src', 'shared', 'email', 'templates');

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 2,
});
const page = await context.newPage();

// The review email, as a customer receives it
Handlebars.registerPartial('logo', await readFile(join(templates, 'partials', 'logo.hbs'), 'utf8'));
const email = Handlebars.compile(await readFile(join(templates, 'review-request.hbs'), 'utf8'))({
  firstName: 'Amina',
  businessName: 'Acme Studio',
  serviceName: 'Haircut & Style',
  bookingDate: 'December 21, 2026',
  reviewUrl: '#',
  ratingUrls: ['#', '#', '#', '#', '#'],
  signature: '',
});
await page.setViewportSize({ width: 720, height: 900 });
await page.setContent(email, { waitUntil: 'load' });
await page.evaluate(() => {
  document.body.style.background = 'transparent';
  document.querySelector('.wrapper').style.padding = '0';
});
const card = page.locator('.container').first();
await card.screenshot({ path: join(outDir, 'email-light.png'), omitBackground: true });
console.log('Saved email-light.png');

await browser.close();
