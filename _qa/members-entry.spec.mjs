import { expect, test } from '@playwright/test';

const languages = [
  {
    code: 'pt',
    documentLanguage: 'pt-BR',
    title: 'Nem todo projeto precisa começar do zero.',
    invitation: 'Conhecer as assinaturas',
    interest: 'Tenho interesse nas assinaturas',
    message: 'Olá! Tenho interesse nas futuras assinaturas Castle Members. Gostaria de conhecer as opções.'
  },
  {
    code: 'es',
    documentLanguage: 'es',
    title: 'No todo proyecto debería empezar desde cero.',
    invitation: 'Descubrir las membresías',
    interest: 'Me interesan las membresías',
    message: '¡Hola! Me interesan las futuras membresías Castle Members. Quisiera conocer las opciones.'
  },
  {
    code: 'en',
    documentLanguage: 'en',
    title: 'Not every project needs to start from scratch.',
    invitation: 'Explore memberships',
    interest: "I'm interested in membership",
    message: "Hello! I'm interested in the upcoming Castle Members memberships. I'd like to learn about the options."
  }
];

for (const language of languages) {
  test(`the public membership invitation keeps ${language.code} from the home page to WhatsApp`, async ({ page }) => {
    const pageErrors = [];
    page.on('pageerror', error => pageErrors.push(error.message));

    await page.goto(`./?lang=${language.code}#membros`);
    const entry = page.locator('#membros');
    await expect(entry.getByRole('heading', { name: language.title })).toBeVisible();
    const invitation = entry.getByRole('link', { name: language.invitation });
    const destination = new URL(await invitation.getAttribute('href'), page.url());
    expect(destination.pathname).toMatch(/\/premium\/$/);
    expect(destination.searchParams.get('lang')).toBe(language.code);

    await page.goto(destination.href);
    await expect(page.locator('html')).toHaveAttribute('lang', language.documentLanguage);
    await expect(page.getByRole('heading', { name: language.title })).toBeVisible();
    const interest = page.getByRole('link', { name: language.interest });
    const whatsapp = new URL(await interest.getAttribute('href'));
    expect(whatsapp.origin + whatsapp.pathname).toBe('https://wa.me/5595991476397');
    expect(whatsapp.searchParams.get('text')).toBe(language.message);
    expect(pageErrors).toEqual([]);
  });
}

test('the invitation updates its actions when language changes and preserves the selected theme', async ({ page }) => {
  await page.goto('./premium/?lang=pt');
  const language = page.locator('#language');

  for (const locale of [languages[2], languages[1], languages[0]]) {
    await language.selectOption(locale.code);
    await expect(page.locator('html')).toHaveAttribute('lang', locale.documentLanguage);
    await expect(page.getByRole('heading', { name: locale.title })).toBeVisible();
    await expect(page.getByRole('link', { name: locale.interest })).toBeVisible();
    const back = new URL(await page.locator('footer a[data-member-link]').getAttribute('href'));
    expect(back.searchParams.get('lang')).toBe(locale.code);
  }

  await page.locator('#theme').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});
