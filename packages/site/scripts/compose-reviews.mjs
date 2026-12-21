/**
 * Lays the review screens from capture-reviews.mjs out as one showcase image, in light and dark:
 * Settings → Reviews in a browser window, the booking page's reviews beside it, and the form a
 * customer opens from the review email in front, on the site's indigo stage.
 *
 *   node scripts/compose-reviews.mjs   (from packages/site, after capture-reviews.mjs)
 *
 * Output: src/assets/reviews/reviews-showcase-light.webp, reviews-showcase-dark.webp
 */
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const { chromium } = createRequire(join(here, '..', '..', 'ui', 'package.json'))(
  '@playwright/test',
);
const sharp = createRequire(join(here, '..', 'package.json'))('sharp');

const assets = join(here, '..', 'src', 'assets', 'reviews');
const raw = join(assets, 'raw');

/** The stage, in CSS pixels; rendered at 2x. */
const width = 1600;
const height = 1200;

/** Settings → Reviews without the app's main menu, so the settings menu and list fill the frame. */
async function dashboardCrop(theme) {
  const file = join(raw, `dashboard-${theme}.png`);
  const { width: w, height: h } = await sharp(file).metadata();
  const left = Math.round(w * 0.179);
  return sharp(file)
    .extract({ left, top: 0, width: w - left, height: Math.round(h * 0.905) })
    .png()
    .toBuffer();
}

/** The colour of a capture's top left corner, to pad it without a visible seam. */
async function pageBackground(file) {
  const { data } = await sharp(file)
    .extract({ left: 0, top: 0, width: 1, height: 1 })
    .raw()
    .toBuffer({ resolveWithObject: true });
  return `rgb(${data[0]}, ${data[1]}, ${data[2]})`;
}

const dataUrl = (buffer) => `data:image/png;base64,${buffer.toString('base64')}`;

function html({ theme, dashboard, booking, bookingBackground, form }) {
  const dark = theme === 'dark';
  const frame = dark ? '#1c1820' : '#ffffff';
  const bar = dark ? '#26212b' : '#f4f2f6';
  const barText = dark ? '#a59bab' : '#776d7c';
  const border = dark ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.08)';
  const chip = dark ? '#1c1820' : '#ffffff';
  const chipText = dark ? '#f5f3f7' : '#1f1a22';
  const chipMuted = dark ? '#a59bab' : '#776d7c';

  const window = (url, image, style, imageStyle = '') => `
    <div class="window" style="${style}">
      <div class="bar">
        <span class="dots"><i></i><i></i><i></i></span>
        <span class="url">${url}</span>
      </div>
      <img src="${image}" style="${imageStyle}" />
    </div>`;

  return `<!doctype html>
<html><head><style>
  * { box-sizing: border-box; margin: 0; }
  body {
    width: ${width}px; height: ${height}px; overflow: hidden; position: relative;
    font-family: 'Inter', 'Roboto', system-ui, sans-serif;
    background: ${dark ? '#17112f' : '#3b2fc9'};
  }
  .glow { position: absolute; inset: 0;
    background:
      radial-gradient(60% 55% at 85% 8%, ${dark ? 'rgba(99,82,255,0.45)' : 'rgba(129,119,255,0.85)'}, transparent 70%),
      radial-gradient(55% 50% at 5% 100%, ${dark ? 'rgba(76,29,149,0.55)' : 'rgba(46,16,140,0.7)'}, transparent 70%);
  }
  .grid { position: absolute; inset: 0;
    background-image:
      linear-gradient(rgba(255,255,255,0.07) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255,255,255,0.07) 1px, transparent 1px);
    background-size: 48px 48px;
    mask-image: radial-gradient(70% 70% at 50% 45%, #000 30%, transparent 100%);
  }
  .accent { position: absolute; top: 0; right: 0; width: 96px; height: 96px; background: #fbbf24; }
  .window {
    position: absolute; background: ${frame}; border: 1px solid ${border};
    box-shadow: 0 2px 0 rgba(0,0,0,0.04), 0 40px 80px -24px rgba(12,6,40,0.6);
    overflow: hidden;
  }
  .bar { height: 34px; display: flex; align-items: center; gap: 14px; padding: 0 14px;
    background: ${bar}; border-bottom: 1px solid ${border}; }
  .dots { display: flex; gap: 6px; }
  .dots i { width: 10px; height: 10px; border-radius: 50%; background: ${dark ? '#4a4250' : '#d9d4de'}; }
  .url { font-size: 13px; color: ${barText}; background: ${dark ? '#1c1820' : '#ffffff'};
    padding: 4px 12px; border: 1px solid ${border}; }
  .window img { display: block; width: 100%; }
  .card { position: absolute; background: ${frame}; border: 1px solid ${border};
    box-shadow: 0 2px 0 rgba(0,0,0,0.04), 0 40px 80px -24px rgba(12,6,40,0.65); }
  .card img { display: block; width: 100%; }
  .chip { position: absolute; display: flex; align-items: center; gap: 14px; padding: 14px 18px;
    background: ${chip}; border: 1px solid ${border}; color: ${chipText};
    box-shadow: 0 24px 48px -16px rgba(12,6,40,0.55); }
  .chip .icon { width: 40px; height: 40px; display: grid; place-items: center; background: #fbbf24; color: #1f1a22; }
  .chip strong { display: block; font-size: 16px; font-weight: 700; }
  .chip span.text { display: block; font-size: 13px; color: ${chipMuted}; margin-top: 2px; }
</style></head>
<body>
  <div class="glow"></div>
  <div class="grid"></div>
  <span class="accent"></span>

  ${window(
    'app.pikslots.com/home/settings/reviews',
    dashboard,
    'left: 64px; top: 84px; width: 1040px;',
  )}

  ${window(
    'acme-studio.pikslots.com',
    booking,
    'right: 56px; top: 236px; width: 520px; padding-bottom: 0;',
    `padding: 26px 28px 8px; background: ${bookingBackground};`,
  )}

  <div class="card" style="left: 300px; bottom: 56px; width: 430px;">
    <img src="${form}" />
  </div>

  <div class="chip" style="right: 120px; bottom: 150px;">
    <span class="icon">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="0"/><path d="m22 7-10 6L2 7"/></svg>
    </span>
    <span>
      <strong>Review request sent</strong>
      <span class="text">1 hour after the visit ends</span>
    </span>
  </div>
</body></html>`;
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2 });

for (const theme of ['light', 'dark']) {
  const content = html({
    theme,
    dashboard: dataUrl(await dashboardCrop(theme)),
    booking: dataUrl(await readFile(join(raw, `booking-page-${theme}.png`))),
    bookingBackground: await pageBackground(join(raw, `booking-page-${theme}.png`)),
    form: dataUrl(await readFile(join(raw, `review-page-${theme}.png`))),
  });
  await page.setContent(content, { waitUntil: 'load' });
  const png = await page.screenshot();
  const out = join(assets, `reviews-showcase-${theme}.webp`);
  await sharp(png).webp({ quality: 90 }).toFile(out);
  console.log(`Saved reviews-showcase-${theme}.webp`);
}

await browser.close();
