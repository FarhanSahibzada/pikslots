/**
 * Captures the product screens used on the site, in light and dark mode, at 2x resolution.
 *
 *   PIKSLOTS_USER=... PIKSLOTS_PASSWORD=... node scripts/capture-screenshots.mjs
 *   (from packages/site, with the app running; then run `bun run screenshots` to crop them)
 *
 * Output: src/assets/screenshots/raw/<name>-light.png and <name>-dark.png, the input of
 * polish-screenshots.ts.
 *
 * Nothing is changed in the app: the theme is switched in the browser only, placeholder names
 * from the development database are replaced on the page just before each capture, and the
 * class screens only open dialogs and fill in fields, without saving anything.
 * Playwright is borrowed from packages/ui, where it is already installed for the e2e tests.
 */
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const require = createRequire(join(here, '..', '..', 'ui', 'package.json'));
const { chromium } = require('@playwright/test');

const app = process.env.PIKSLOTS_APP_URL ?? 'http://localhost:5173';
const bookingPage = process.env.PIKSLOTS_BOOKING_URL ?? 'http://acme-studio.localhost:5173/';
const user = process.env.PIKSLOTS_USER;
const password = process.env.PIKSLOTS_PASSWORD;
const outDir = join(here, '..', 'src', 'assets', 'screenshots', 'raw');

if (!user || !password) {
  console.error('Set PIKSLOTS_USER and PIKSLOTS_PASSWORD to a dashboard account.');
  process.exit(1);
}

/** The class session opened for the `class-session` screen: one with a short guest list. */
const classSession = process.env.PIKSLOTS_CLASS_SESSION ?? 'Reformer Pilates (7/8)';

/** Opens the new-appointment dialog on its Classes tab, picks a class and adds three guests. */
async function newClassSession(page) {
  await page.locator('header [data-slot="dropdown-menu-trigger"]').click();
  await page.getByRole('menuitem', { name: 'New booking' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.waitFor();
  await page.waitForTimeout(600);
  await dialog.getByRole('tab', { name: 'Classes' }).click();
  await dialog.getByText('Select a class').click();
  await page.getByRole('option').first().click();
  const search = dialog.getByPlaceholder(/Search by name/).last();
  // Search matches the start of a name or email, so try a few letters until three are added
  let added = 0;
  for (const letter of 'eloamns') {
    if (added === 3) break;
    await search.fill(letter);
    await page.waitForTimeout(900);
    // Search results are the only buttons in the dialog that show an email address
    const result = dialog.getByRole('button').filter({ hasText: '@' }).first();
    if (await result.count()) {
      await result.click();
      added++;
    }
  }
  await search.fill('');
  await page.mouse.move(0, 0);
}

/**
 * Screens to capture. `only` limits a run to some of them: node ... calendar team
 * `prepare` runs after the page has loaded, for screens that need a dialog open.
 */
const screens = [
  { name: 'booking-page', url: bookingPage },
  { name: 'appearance', url: `${app}/home/settings/brand/appearance` },
  { name: 'booking-setup', url: `${app}/home/settings/booking-preferences/booking-setup` },
  { name: 'booking-policies', url: `${app}/home/settings/booking-preferences/booking-policies` },
  { name: 'team', url: `${app}/home/settings/team` },
  { name: 'notifications', url: `${app}/home/settings/notifications/your-notifications` },
  { name: 'calendar', url: `${app}/home/bookings` },
  { name: 'dashboard', url: `${app}/home` },
  {
    name: 'class-session',
    url: `${app}/home/bookings`,
    prepare: async (page) => {
      await page.getByText(classSession).first().click();
      await page.getByRole('dialog').waitFor();
    },
  },
  { name: 'class-session-new', url: `${app}/home/bookings`, prepare: newClassSession },
];
const only = process.argv.slice(2);

/** Text from the development setup, swapped for production-style text before capture. */
const replacements = {
  'Testing Service': 'Hair Cut',
  'acme-studio.localhost:5173': 'acme-studio.pikslots.com',
  'localhost:5173': 'pikslots.com',
};

const browser = await chromium.launch();
// The viewport matches the window the crop coordinates in polish-screenshots.ts were measured in.
const context = await browser.newContext({
  viewport: { width: 1920, height: 929 },
  deviceScaleFactor: 2,
});
const page = await context.newPage();

// Sign in once. The session is shared by every capture below.
await page.goto(`${app}/login`, { waitUntil: 'networkidle' });
await page.locator('input[name="userNameOrEmail"]').fill(user);
await page.locator('input[name="password"]').fill(password);
await page.locator('button[type="submit"]').click();
await page.waitForURL('**/home**');

for (const theme of ['light', 'dark']) {
  await page.emulateMedia({ colorScheme: theme });
  // The dashboard reads its theme from localStorage; booking pages follow the colour scheme.
  await page.evaluate((value) => localStorage.setItem('theme', value), theme);

  for (const screen of screens) {
    if (only.length && !only.includes(screen.name)) continue;

    await page.goto(screen.url, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1200);
    if (screen.prepare) {
      await screen.prepare(page);
      // Dialogs focus their first control; a focus ring in a screenshot looks like a glitch
      await page.evaluate(
        () => document.activeElement instanceof HTMLElement && document.activeElement.blur(),
      );
      await page.waitForTimeout(600);
    }

    await page.evaluate((map) => {
      const swap = (text) =>
        Object.entries(map).reduce((result, [from, to]) => result.replaceAll(from, to), text);
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        if (node.nodeValue) node.nodeValue = swap(node.nodeValue);
      }
      for (const input of document.querySelectorAll('input')) input.value = swap(input.value);
    }, replacements);

    const file = join(outDir, `${screen.name}-${theme}.png`);
    await page.screenshot({ path: file });
    console.log(`Saved ${screen.name}-${theme}.png`);
  }
}

await browser.close();
