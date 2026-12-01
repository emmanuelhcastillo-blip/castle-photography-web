import { test, expect } from '@playwright/test';
test('current gallery opens and returns keyboard focus', async ({page}) => {
  await page.goto('./?lang=pt');
  await expect(page.locator('.frame')).toHaveCount(17);
  const first = page.locator('.frame').first();
  await first.click();
  const dialog = page.locator('.lb');
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('.lb__close')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(dialog.locator('.lb__close')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(first).toBeFocused();
});
test('current booking validation and encoded destination', async ({page}) => {
  await page.route('https://wa.me/**', route => route.fulfill({body:'Test only'}));
  await page.goto('./?lang=pt#reservar');
  const form = page.locator('#form-reserva'), name = form.locator('#f-nome');
  await name.fill('   '); await form.locator('button[type=submit]').click();
  await expect(name).toHaveAttribute('aria-invalid','true');
  await name.fill('Ana & José');
  const [request] = await Promise.all([page.waitForRequest('https://wa.me/**'),form.locator('button[type=submit]').click()]);
  const url = new URL(request.url());
  expect(url.pathname).toBe('/5595991476397');
  expect(url.searchParams.get('text')).toContain('Ana & José');
});
test('mobile navigation closes after selecting an anchor', async ({page}) => {
  await page.goto('./?lang=pt');
  await page.locator('.nav__mobile summary').click();
  await page.locator('.nav__mobile a[href="#portfolio"]').click();
  await expect(page.locator('.nav__mobile')).not.toHaveAttribute('open','');
  await expect(page).toHaveURL(/#portfolio$/);
});
test('theme persists and simple mode works', async ({page}) => {
  await page.goto('./?lang=pt');
  await page.locator('[data-theme-toggle]').first().click();
  await expect(page.locator('html')).toHaveAttribute('data-theme','light');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme','light');
  await page.goto('./simple.html?lang=es');
  await expect(page.locator('main')).toBeVisible();
});
test('missing ScrollTrigger does not leave content hidden', async ({page}) => {
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.route(/\/js\/vendor\/ScrollTrigger\.min\.js(?:\?.*)?$/, route => route.abort());
  await page.goto('./?lang=pt');
  await expect(page.locator('html')).not.toHaveClass(/js-motion|js-intro/);
  await expect(page.locator('.loader')).toBeHidden();
});
