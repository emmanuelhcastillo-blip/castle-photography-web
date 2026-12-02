import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { chromium } from 'playwright';

const revision = process.argv[2];
const baseURL = process.env.CASTLE_URL;
if (!revision || !baseURL) {
  throw new Error('Set CASTLE_URL and pass the baseline Git revision');
}
const root = fileURLToPath(new URL('../', import.meta.url));
const pages = [
  { url: './?lang=pt', stylesheet: 'css/factory-entry.css', selectors: ['.nav', '#membros'] },
  { url: './premium/?lang=pt', stylesheet: 'premium/preview.css', selectors: ['.mast', 'main', 'footer'] }
];
const widths = [320, 760, 980, 1100, 1440];
const themes = ['dark', 'light'];

async function readLayout(context, pageSpec, theme, originalCSS) {
  const page = await context.newPage();
  try {
    if (originalCSS) {
      await page.route(url => url.pathname.endsWith('/' + pageSpec.stylesheet), route =>
        route.fulfill({ contentType: 'text/css', body: originalCSS }));
    }
    const response = await page.goto(new URL(pageSpec.url, baseURL).href);
    assert.equal(response.status(), 200);
    assert.equal(await page.locator('html').getAttribute('data-theme'), theme);
    await page.evaluate(() => document.fonts.ready);
    await page.locator('.members-faq details').first().evaluate(element => { element.open = true; });

    return await page.evaluate(selectors => selectors.map(selector => {
      const section = document.querySelector(selector);
      const properties = [
        'display', 'position', 'isolation', 'visibility', 'grid-template-columns', 'gap',
        'margin', 'padding', 'min-height', 'max-width', 'color', 'opacity', 'background',
        'border', 'font-family', 'font-size', 'font-weight', 'line-height',
        'text-transform', 'text-decoration', 'text-wrap', 'letter-spacing', 'cursor'
      ];
      return [section, ...section.querySelectorAll('*')].map(element => {
        const style = getComputedStyle(element);
        const bounds = element.getBoundingClientRect();
        return [element.tagName, bounds.width, bounds.height, ...properties.map(property => style.getPropertyValue(property))];
      });
    }), pageSpec.selectors);
  } finally {
    await page.close();
  }
}

const browser = await chromium.launch({ executablePath: process.env.CASTLE_CHROMIUM });
try {
  for (const pageSpec of pages) {
    const original = execFileSync('git', ['show', `${revision}:${pageSpec.stylesheet}`], { cwd: root });
    const candidate = readFileSync(new URL('../' + pageSpec.stylesheet, import.meta.url));
    for (const width of widths) {
      for (const theme of themes) {
        const context = await browser.newContext({
          viewport: { width, height: 900 },
          colorScheme: theme,
          reducedMotion: 'reduce'
        });
        try {
          await context.addInitScript(value => localStorage.setItem('castle-theme', value), theme);
          const before = await readLayout(context, pageSpec, theme, original.toString('utf8'));
          const after = await readLayout(context, pageSpec, theme);
          try {
            assert.deepEqual(after, before, `${pageSpec.stylesheet} at ${width}px in ${theme}`);
          } catch (error) {
            throw new Error(error.message.split('\n').slice(0, 40).join('\n'));
          }
        } finally {
          await context.close();
        }
      }
    }
    console.log(`${pageSpec.stylesheet}: 10 matching layouts, ${gzipSync(original).length} → ${gzipSync(candidate).length} bytes gzip`);
  }
} finally {
  await browser.close();
}
