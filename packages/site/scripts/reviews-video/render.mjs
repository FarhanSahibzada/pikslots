/**
 * Renders video.html to an MP4 for LinkedIn: 1080×1350, 30 frames a second.
 *
 *   node scripts/reviews-video/render.mjs [output.mp4]      (from packages/site)
 *   node scripts/reviews-video/render.mjs --stills 1.5 6 10  (single frames, to check a layout)
 *
 * Each frame is a screenshot after seek(t), so the video is exact and does not depend on how
 * fast the machine is. encode.swift turns the frames into H.264 with macOS's AVFoundation.
 */
import { execFileSync } from 'node:child_process';
import { mkdir, rm } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const { chromium } = createRequire(join(here, '..', '..', '..', 'ui', 'package.json'))(
  '@playwright/test',
);

const fps = 30;
const args = process.argv.slice(2);
const stills = args[0] === '--stills' ? args.slice(1).map(Number) : null;
const output = resolve(stills ? '' : (args[0] ?? 'pikslots-reviews.mp4'));
const frames = join(tmpdir(), `pikslots-reviews-frames-${process.pid}`);

const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] });
const page = await browser.newPage({ viewport: { width: 1080, height: 1350 } });
await page.goto(pathToFileURL(join(here, 'video.html')).href, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
const duration = await page.evaluate(() => window.DURATION);

if (stills) {
  for (const t of stills) {
    await page.evaluate((s) => window.seek(s), t);
    await page.screenshot({ path: `still-${t}.png` });
    console.log(`Saved still-${t}.png`);
  }
  await browser.close();
  process.exit(0);
}

await mkdir(frames, { recursive: true });
const total = Math.round(duration * fps);
for (let i = 0; i < total; i++) {
  await page.evaluate((s) => window.seek(s), i / fps);
  await page.screenshot({ path: join(frames, `${String(i).padStart(5, '0')}.png`) });
  if (i % 150 === 0) console.log(`Frame ${i} of ${total}`);
}
await browser.close();

execFileSync('swift', [join(here, 'encode.swift'), frames, output, String(fps)], {
  stdio: 'inherit',
});
await rm(frames, { recursive: true, force: true });
console.log(`Saved ${output}`);
