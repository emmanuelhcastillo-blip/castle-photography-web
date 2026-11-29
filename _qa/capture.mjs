import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium } from '@playwright/test';

const url = process.env.CASTLE_URL || 'http://127.0.0.1:4173/castle-photography-web/';
const label = process.env.CASTLE_LABEL || 'local';
const output = resolve('artifacts', 'captures', label);
const browser = await chromium.launch({ executablePath: process.env.CASTLE_CHROMIUM });
await mkdir(output, { recursive: true });

async function capture(page, file) {
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: resolve(output, file + '.png'), animations: 'disabled', scale: 'css' });
}

try {
  for (const [width, height] of [[320, 700], [360, 800], [390, 844], [768, 1024], [844, 390], [1024, 768], [1440, 900], [1920, 1080]]) {
    for (const colorScheme of ['dark', 'light']) {
      const page = await browser.newPage({
        viewport: { width, height }, deviceScaleFactor: width === 390 ? 3 : 1, colorScheme, reducedMotion: 'reduce'
      });
      await page.goto(url);
      await page.locator('.hero__print img').evaluate(image => image.decode());
      await capture(page, 'hero-' + width + 'x' + height + '-' + colorScheme);
      if (width === 390) {
        const form = page.locator('#reservar');
        await form.evaluate(node => scrollTo(0, node.offsetTop + 56));
        await capture(page, 'booking-' + colorScheme);
        const frame = page.locator('.frame').first();
        await frame.click();
        await page.locator('.lb img').evaluate(image => image.decode());
        await capture(page, 'gallery-' + colorScheme);
      }
      await page.close();
    }
  }
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, colorScheme: 'dark' });
  await page.route(/\/js\/castle\.js(?:\?.*)?$/, route => route.abort());
  await page.goto(url);
  await page.locator('.hero__print img').evaluate(image => image.decode());
  await capture(page, 'hero-script-aborted');
} finally {
  await browser.close();
}
console.log('Capturas guardadas en ' + output);
