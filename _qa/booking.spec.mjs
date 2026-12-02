import { expect, test } from '@playwright/test';

const whatsapp = 'https://wa.me/**';
const contact = 'https://wa.me/5595991476397';

async function interceptWhatsApp(page) {
  await page.route(whatsapp, route => route.fulfill({ body: 'Local booking test' }));
}

async function requestMessage(page, form) {
  const [request] = await Promise.all([
    page.waitForRequest(whatsapp),
    form.locator('button[type="submit"]').click()
  ]);
  const url = new URL(request.url());
  expect(url.origin + url.pathname).toBe(contact);
  return url.searchParams.get('text');
}

for (const [locale, greeting] of [
  ['pt', 'Olá! Sou Ana & José. Quero reservar:'],
  ['es', '¡Hola! Soy Ana & José. Quiero reservar:'],
  ['en', "Hi! I'm Ana & José. I'd like to book:"]
]) {
  test(`photo booking sends the selected fields for ${locale}`, async ({ page }) => {
    if (locale === 'es') await page.setViewportSize({ width: 1440, height: 900 });
    await interceptWhatsApp(page);
    await page.goto(`./?lang=${locale}#reservar`);

    const form = page.locator('#form-reserva');
    await form.locator('#f-nome').fill('  Ana & Jose\u0301  ');
    await form.locator('#f-pacote').selectOption({ index: 1 });
    await form.locator('#f-local').selectOption('Centro');
    await form.locator('#f-hora').selectOption({ index: 1 });

    const packageLabel = await form.locator('#f-pacote option:checked').textContent();
    const timeLabel = await form.locator('#f-hora option:checked').textContent();
    const message = await requestMessage(page, form);
    expect(message.startsWith(greeting)).toBe(true);
    for (const value of [packageLabel.trim(), 'Centro', timeLabel.trim().toLowerCase()]) {
      expect(message).toContain(value);
    }
  });
}

test('booking validates names and sends an editing quote when the motion script fails', async ({ page }) => {
  await page.route(/\/js\/castle\.js(?:\?.*)?$/, route => route.abort());
  await interceptWhatsApp(page);
  await page.goto('./?lang=es#reservar');

  const form = page.locator('#form-reserva');
  const name = form.locator('#f-nome');
  const photoFields = form.locator('[data-photo-field]');
  const service = form.locator('#f-pacote');
  const button = form.locator('button[type="submit"]');

  await service.selectOption('Edição de fotos ou vídeo');
  for (const field of await photoFields.all()) {
    await expect(field).toBeHidden();
    await expect(field.locator('select')).toBeDisabled();
  }
  await service.selectOption({ index: 0 });
  for (const field of await photoFields.all()) {
    await expect(field).toBeVisible();
    await expect(field.locator('select')).toBeEnabled();
  }

  await service.selectOption('Edição de fotos ou vídeo');
  await name.fill('   ');
  await button.click();
  await expect(name).toBeFocused();
  await expect(name).toHaveAttribute('aria-invalid', 'true');
  await expect(form.locator('#f-nome-err')).toBeVisible();

  await name.fill('Ana');
  const quote = await service.locator('option:checked').textContent();
  expect(await requestMessage(page, form)).toBe(`¡Hola! Soy Ana. Quisiera un presupuesto para ${quote.trim()}.`);
});
