import assert from 'node:assert/strict';
import { chromium, firefox, webkit } from 'playwright';
const origin = new URL(process.env.CASTLE_HOME_TEST_URL || 'http://127.0.0.1:18795/');
const canonical = 'https://castlecreative.pro';
const locales = [
  ['pt-BR', '/', 'Me dê um olhar', '/privacidade.html'],
  ['es', '/es/', 'Dame una mirada', '/es/privacidad/'],
  ['en', '/en/', 'Give me a look', '/en/privacy/']
];
const engine = { chromium, firefox, webkit }[process.env.CASTLE_ENGINE || 'chromium'];
const browser = await engine.launch({ executablePath: engine === chromium ? process.env.CASTLE_CHROMIUM : undefined });
try {
  const staticTab = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  for (const [lang, path, heading, privacy] of locales) {
    const response = await staticTab.goto(new URL(path, origin).href);
    assert.equal(response.status(), 200, path);
    assert.equal(await staticTab.locator('html').getAttribute('lang'), lang);
    assert.equal(await staticTab.locator('link[rel=canonical]').getAttribute('href'), canonical + path);
    for (const [other, target] of [...locales, ['x-default', '/']]) {
      assert.equal(await staticTab.locator(`link[rel=alternate][hreflang="${other}"]`).getAttribute('href'), canonical + target);
    }
    assert.equal(await staticTab.locator('meta[property="og:url"]').getAttribute('content'), canonical + path);
    assert.match(await staticTab.locator('h1').innerText(), new RegExp(heading, 'i'));
    assert.equal(await staticTab.locator('.frame').count(), 17);
    assert.match(await staticTab.locator('#precos').innerText(), /R\$\s*127/);
    assert.match(await staticTab.locator('#precos').innerText(), /R\$\s*255/);
    assert.equal(new URL(await staticTab.locator('.foot__links a').first().getAttribute('href'), staticTab.url()).pathname, privacy);
    assert.ok(await staticTab.locator('.hero__print img').evaluate(img => img.complete && img.naturalWidth > 0));
    const alt = await staticTab.locator('.hero__print img').getAttribute('alt');
    assert.match(alt, /^Mulher|^Mujer|^Woman/);
    assert.ok(alt.startsWith(({ 'pt-BR': 'Mulher', es: 'Mujer', en: 'Woman' })[lang]));
    assert.ok(await staticTab.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    console.log('Static locale, photos, prices, navigation and metadata:', lang);
  }
  const tab = await browser.newPage({ locale: 'en', reducedMotion: 'reduce', viewport: { width: 390, height: 844 } });
  const errors = [];
  tab.on('pageerror', error => errors.push(error.message));
  await tab.goto(origin.href);
  assert.equal(await tab.locator('html').getAttribute('lang'), 'pt-BR');
  await tab.goto(new URL('?lang=es&utm_source=qa#portfolio', origin).href);
  await tab.waitForURL(url => url.pathname === '/es/' && url.search === '?utm_source=qa' && url.hash === '#portfolio');
  assert.equal(await tab.locator('html').getAttribute('lang'), 'es');
  assert.equal(await tab.locator('[data-setlang=en]').getAttribute('href'), '/en/');
  await tab.locator('.frame').first().click();
  await tab.locator('.lb.open').waitFor({ timeout: 3500 });
  await tab.keyboard.press('Escape');
  await tab.locator('.lb.open').waitFor({ state: 'detached' });
  assert.deepEqual(errors, []);
  assert.match(await (await tab.request.get(new URL('/sitemap.xml', origin).href)).text(), /<loc>https:\/\/castlecreative\.pro\/es\/<\/loc>/);
  console.log('Legacy redirect preserves query/hash, language switch, browser scripts and sitemap: OK');
} finally {
  await browser.close();
}
