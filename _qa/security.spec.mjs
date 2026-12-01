import { test, expect } from '@playwright/test';
for (const lang of ['pt','es','en']) {
  test('primary page CSP permits normal startup and blocks unapproved script: '+lang, async ({page}) => {
    await page.addInitScript(() => {
      window.__castleCsp = [];
      document.addEventListener('securitypolicyviolation', e => window.__castleCsp.push(e.effectiveDirective));
    });
    await page.goto('./?lang='+lang);
    await expect(page.locator('html')).toHaveAttribute('data-lang',lang);
    await expect(page.locator('html')).not.toHaveClass(/i18n-wait/);
    await expect(page.locator('main')).toBeVisible();
    expect(await page.evaluate(() => window.__castleCsp)).toEqual([]);
    await page.evaluate(() => {
      const script = document.createElement('script');
      script.textContent = 'window.__castleUnexpectedScript = true';
      document.head.append(script);
    });
    await expect.poll(() => page.evaluate(() => window.__castleCsp.some(d => d === 'script-src-elem' || d === 'script-src'))).toBe(true);
    expect(await page.evaluate(() => Boolean(window.__castleUnexpectedScript))).toBe(false);
  });
}
test('booking treats replacement syntax as literal user text', async ({page}) => {
  await page.goto('./?lang=es');
  await page.locator('#f-nome').fill('$& {pacote}');
  await page.locator('#form-reserva').evaluate(form => {
    form.addEventListener('submit', e => e.preventDefault(), {once:true});
    form.requestSubmit();
  });
  await expect(page.locator('#f-text')).toHaveValue(/\$& \{pacote\}/);
});
