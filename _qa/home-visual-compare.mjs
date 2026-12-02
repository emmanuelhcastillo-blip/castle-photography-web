import assert from 'node:assert/strict';
import { chromium } from 'playwright';
const old = process.env.CASTLE_BASELINE || 'http://127.0.0.1:18796';
const next = process.env.CASTLE_CANDIDATE || 'http://127.0.0.1:18795';
const browser = await chromium.launch({ executablePath: process.env.CASTLE_CHROMIUM });
try {
  for (const viewport of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
    for (const lang of ['pt', 'es', 'en']) {
      const shots = [];
      const sizes = [];
      for (const url of [old + '/?lang=' + lang, next + (lang === 'pt' ? '/' : '/' + lang + '/')]) {
        const context = await browser.newContext({ viewport, reducedMotion: 'reduce', colorScheme: 'dark' });
        const page = await context.newPage();
        await page.goto(url, { waitUntil: 'networkidle' });
        await page.evaluate(() => document.fonts.ready);
        sizes.push(await page.locator('.hero').boundingBox());
        shots.push(await page.screenshot({ animations: 'disabled' }));
        await context.close();
      }
      assert.deepEqual(sizes[0], sizes[1], `${viewport.width}px ${lang}: hero geometry changed`);
      assert.ok(shots[0].equals(shots[1]), `${viewport.width}px ${lang}: screenshots differ`);
      console.log(`${viewport.width}px ${lang}: identical viewport pixels`);
    }
  }
} finally {
  await browser.close();
}
