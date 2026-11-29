import { test, expect } from '@playwright/test';
import axe from 'axe-core';

const instagram = 'https://www.instagram.com/castleeee_ed/';
const waRoute = 'https://wa.me/**';

async function acceptWhatsApp(page) {
  await page.route(waRoute, route => route.fulfill({ body: 'WhatsApp test destination' }));
}

function message(url) {
  const parsed = new URL(url);
  expect(parsed.pathname).toBe('/5595991476397');
  return parsed.searchParams.get('text');
}

test('the audience count links to the author’s correct profile', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByRole('link', { name: 'Mais de 23 mil seguidores' })).toHaveAttribute('href', instagram);
  const graph = await page.locator('script[type="application/ld+json"]').evaluate(node => JSON.parse(node.textContent)['@graph']);
  expect(graph.find(node => node['@type'] === 'Person').sameAs).toEqual([instagram]);
  expect(graph.find(node => node['@id'].endsWith('#business')).sameAs)
    .toEqual(['https://www.instagram.com/castle.photography.bv/']);
});

test('without JS the mobile menu, original photos and package links work', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 320, height: 700 } });
  await acceptWhatsApp(page);
  await page.goto(baseURL);
  await page.getByText('Menu', { exact: true }).click();
  await page.getByRole('navigation', { name: 'Navegação móvel' }).getByRole('link', { name: 'Portfólio' }).click();
  await expect(page).toHaveURL(/#portfolio$/);
  await expect(page.locator('.frame').first()).toHaveAttribute('href', 'img/foto-blazer.webp');
  await page.locator('.frame').first().click();
  await expect(page).toHaveURL(/\/img\/foto-blazer\.webp$/);
  await page.goto(baseURL);
  const [request] = await Promise.all([
    page.waitForRequest(waRoute),
    page.getByRole('link', { name: 'Quero a Mini sessão' }).click()
  ]);
  expect(message(request.url())).toContain('Mini sessão de R$ 127');
  await page.close();
});

test('the photo and booking escape hatch survive a failed script', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.route(/\/js\/castle\.js(?:\?.*)?$/, route => route.abort());
  await page.goto('./#reservar');
  await expect(page.getByRole('heading', { name: 'Reserve a sua sessão' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Conversar sobre uma sessão' })).toBeVisible();
  expect(await page.locator('.tray img').evaluate(img => getComputedStyle(img).filter)).toBe('none');
});

test('session requests validate names and encode the package and location once', async ({ page }) => {
  await acceptWhatsApp(page);
  await page.goto('./#reservar');
  const form = page.locator('#form-reserva');
  await form.getByLabel('Seu nome').fill('   ');
  await form.getByRole('button', { name: 'Abrir WhatsApp' }).click();
  await expect(form.getByLabel('Seu nome')).toBeFocused();
  await expect(form.getByText('Escreva o seu nome para a mensagem.')).toBeVisible();
  await form.getByLabel('Seu nome').fill('  Ana & José  ');
  await expect(form.getByText('Escreva o seu nome para a mensagem.')).toBeHidden();
  await form.getByLabel('Pacote').selectOption({ label: 'Sessão completa — R$ 255' });
  await form.getByLabel('Local').selectOption('Centro');
  await form.getByLabel('Horário').selectOption('Manhã');
  const [request] = await Promise.all([
    page.waitForRequest(waRoute),
    form.getByRole('button', { name: 'Abrir WhatsApp' }).click()
  ]);
  const text = message(request.url());
  for (const phrase of ['Ana & José', 'Sessão completa (R$ 255)', 'Centro', 'Período: manhã.']) {
    expect(text).toContain(phrase);
  }
});

test('booking asks the client to choose morning or late afternoon', async ({ page }) => {
  await acceptWhatsApp(page);
  await page.goto('./#reservar');
  const form = page.locator('#form-reserva');
  const periods = form.getByLabel('Horário');
  expect(await periods.locator('option:enabled').allTextContents()).toEqual(['Manhã', 'Fim de tarde']);
  await expect(periods).toHaveValue('');
  await form.getByLabel('Seu nome').fill('Ana');
  await form.getByRole('button', { name: 'Abrir WhatsApp' }).click();
  await expect(periods).toBeFocused();
  await expect(form.getByText('Escolha manhã ou fim de tarde.')).toBeVisible();
  await periods.selectOption('Fim de tarde');
  await expect(form.getByText('Escolha manhã ou fim de tarde.')).toBeHidden();
  const [request] = await Promise.all([
    page.waitForRequest(waRoute),
    form.getByRole('button', { name: 'Abrir WhatsApp' }).click()
  ]);
  expect(message(request.url())).toContain('Período: fim de tarde.');
});

test('editing has a separate request without booking details', async ({ page }) => {
  await acceptWhatsApp(page);
  await page.goto('./#edicao');
  const [request] = await Promise.all([
    page.waitForRequest(waRoute),
    page.getByRole('link', { name: 'Pedir orçamento de edição' }).click()
  ]);
  const text = message(request.url());
  expect(text).toContain('orçamento de edição');
  expect(text).not.toMatch(/local|horário|pix|reservar/i);
});

test('gallery filters, navigates at full resolution and restores focus', async ({ page }) => {
  await page.goto('./#portfolio');
  await expect(page.locator('.frame:visible')).toHaveCount(14);
  await page.getByRole('button', { name: 'Cenas e editoriais' }).click();
  await expect(page.locator('.frame:visible')).toHaveCount(7);
  const first = page.locator('.frame:visible').first();
  await first.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('img')).toHaveAttribute('src', 'img/foto-cadeira.webp');
  await expect(dialog.getByRole('button', { name: 'Fechar foto' })).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(dialog.locator('img')).toHaveAttribute('src', 'img/foto-denim.webp');
  await page.keyboard.press('Tab');
  expect(await page.evaluate(() => !!document.activeElement.closest('dialog'))).toBe(true);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(first).toBeFocused();
});

test('a selected portfolio photo reaches the booking message and can be removed', async ({ page }) => {
  await acceptWhatsApp(page);
  await page.goto('./#portfolio');
  const first = page.locator('.frame').first();
  async function usePhoto() {
    await first.click();
    await page.getByRole('link', { name: 'Usar como referência' }).click();
    await expect(page.getByText('Foto 01 do portfólio', { exact: true })).toBeVisible();
  }
  await usePhoto();
  await page.getByRole('button', { name: 'Remover referência' }).click();
  await expect(page.getByText('Foto 01 do portfólio', { exact: true })).toBeHidden();
  await usePhoto();
  await page.getByLabel('Seu nome').fill('Ana');
  await page.getByLabel('Horário').selectOption('Fim de tarde');
  const [request] = await Promise.all([
    page.waitForRequest(waRoute),
    page.getByRole('button', { name: 'Abrir WhatsApp' }).click()
  ]);
  expect(message(request.url())).toContain('Referência do portfólio: foto 01');
});

test('the hero has one photo request and fits the small mobile and landscape viewports', async ({ browser, baseURL }) => {
  for (const [width, height] of [[320, 700], [360, 800], [390, 844], [768, 1024], [844, 390], [1024, 768], [1440, 900], [1920, 1080]]) {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce', deviceScaleFactor: width === 390 ? 3 : 1 });
    await page.goto(baseURL);
    const image = page.locator('.hero__print img');
    await expect.poll(() => image.evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
    const layout = await page.evaluate(() => {
      const photo = document.querySelector('.hero__print img');
      const action = document.querySelector('.hero__btns a');
      return {
        pageWidth: document.documentElement.scrollWidth,
        photoBottom: photo.getBoundingClientRect().bottom,
        actionBottom: action.getBoundingClientRect().bottom,
        fit: getComputedStyle(photo).objectFit,
        requests: performance.getEntriesByType('resource').filter(resource => /img\/foto-hero[^/]*\.(webp|jpg)/.test(resource.name)).length
      };
    });
    expect(layout.pageWidth).toBe(width);
    expect(layout.fit).toBe('contain');
    expect(layout.requests).toBe(1);
    if ([320, 390, 844].includes(width)) {
      expect(layout.photoBottom).toBeLessThanOrEqual(height);
      expect(layout.actionBottom).toBeLessThanOrEqual(height);
    }
    await page.close();
  }
});

test('theme controls persist and axe reports no WCAG A or AA violations in either theme', async ({ page }) => {
  await page.goto('./');
  for (const [theme, toggle] of [['dark', 'Mudar para o modo claro'], ['light', 'Mudar para o modo escuro']]) {
    await expect(page.locator('html')).toHaveCSS('color-scheme', theme);
    await page.addScriptTag({ content: axe.source });
    const runAxe = () => page.evaluate(async () => (await window.axe.run({
      runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']
    })).violations.map(({ id, nodes }) => ({ id, targets: nodes.map(node => node.target) })));
    expect(await runAxe()).toEqual([]);
    await page.locator('.frame').first().click();
    expect(await runAxe()).toEqual([]);
    await page.keyboard.press('Escape');
    await page.locator('header').getByRole('button', { name: toggle }).click();
    await page.reload();
    await expect(page.locator('html')).toHaveCSS('color-scheme', theme === 'dark' ? 'light' : 'dark');
  }
});

test('mobile navigation closes on Escape and takes keyboard focus to the destination', async ({ page }) => {
  await page.goto('./');
  const menu = page.locator('.nav__mobile summary');
  await menu.focus();
  await page.keyboard.press('Enter');
  const nav = page.getByRole('navigation', { name: 'Navegação móvel' });
  await expect(nav).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(nav).toBeHidden();
  await expect(menu).toBeFocused();
  await page.keyboard.press('Enter');
  await nav.getByRole('link', { name: 'Edição' }).press('Enter');
  await expect(page).toHaveURL(/#edicao$/);
  await expect(page.getByRole('heading', { name: 'Já tem as fotos? Eu edito' })).toBeFocused();
});

test('nested 404s offer a working link to the project home', async ({ page }) => {
  const response = await page.goto('./gone/deeper/');
  expect(response.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'Página não encontrada' })).toBeVisible();
  await page.getByRole('link', { name: 'Voltar ao início' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Me dê um olhar');
});

test('gallery shows a recovery link if the original cannot load', async ({ page }) => {
  await page.route('**/img/foto-blazer.webp', route => route.abort());
  await page.goto('./#portfolio');
  await page.locator('.frame').first().click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByText('Não foi possível carregar a foto.')).toBeVisible();
  await expect(dialog.getByRole('link', { name: 'Abrir foto original' })).toHaveAttribute('href', 'img/foto-blazer.webp');
  await dialog.getByRole('button', { name: 'Próxima foto' }).click();
  await expect(dialog.getByText('Não foi possível carregar a foto.')).toBeHidden();
  await expect(dialog.locator('img')).toHaveAttribute('src', 'img/foto-ruiva.webp');
});

test('WebGL is optional and recovers from context loss', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'The deterministic WebGL backend is configured for Chromium');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('./');
  const print = page.locator('.hero__print');
  await expect(print).not.toHaveClass(/gl-on/);
  await print.hover({ position: { x: 120, y: 150 } });
  await expect(print).toHaveClass(/gl-on/);
  const canvas = page.locator('#lens');
  const photo = print.locator('img');
  await expect(photo).toBeVisible();
  await canvas.evaluate(element => {
    window.testLensContext = element.getContext('webgl').getExtension('WEBGL_lose_context');
    window.testLensContext.loseContext();
  });
  await expect(print).not.toHaveClass(/gl-on/);
  await expect(photo).toBeVisible();
  await page.evaluate(() => window.testLensContext.restoreContext());
  await expect(print).toHaveClass(/gl-on/);
  await page.locator('#portfolio').scrollIntoViewIfNeeded();
  await expect(print).not.toHaveClass(/gl-on/);
});

test('a denied WebGL context leaves the desktop photograph available', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (kind, ...options) {
      return kind === 'webgl' ? null : getContext.call(this, kind, ...options);
    };
  });
  await page.goto('./');
  const print = page.locator('.hero__print');
  const lensLoad = page.waitForResponse(/\/js\/lens\.js(?:\?.*)?$/);
  await print.hover();
  await lensLoad;
  await expect(print).not.toHaveClass(/gl-on/);
  await expect(print.locator('img')).toBeVisible();
});

test('mobile gallery responds to a horizontal touch gesture', async ({ browser, browserName, baseURL }) => {
  test.skip(browserName !== 'chromium', 'Uses Chrome DevTools touch input');
  const page = await browser.newPage({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  await page.goto(baseURL + '#portfolio');
  await page.locator('.frame').first().tap();
  const photo = page.getByRole('dialog').locator('.lb__photo');
  const image = photo.locator('img');
  await expect(image).toBeVisible();
  const bounds = await image.boundingBox();
  const y = Math.round(bounds.y + bounds.height / 2);
  const client = await page.context().newCDPSession(page);
  await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 275, y }] });
  for (const x of [230, 190, 150, 110]) {
    await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y }] });
  }
  await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await expect(image).toHaveAttribute('src', 'img/foto-ruiva.webp');
  await page.close();
});

test('slow startup keeps the hero action usable and never invokes the lens on mobile', async ({ browser, browserName, baseURL }) => {
  test.skip(browserName !== 'chromium', 'Uses Chrome DevTools throttling');
  const page = await browser.newPage({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  const client = await page.context().newCDPSession(page);
  await client.send('Network.enable');
  await client.send('Network.emulateNetworkConditions', {
    offline: false, latency: 350, downloadThroughput: 50_000, uploadThroughput: 40_000
  });
  await client.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await page.goto(baseURL, { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('link', { name: 'Reservar pelo WhatsApp' })).toBeInViewport();
  await expect(page.locator('.hero__print')).not.toHaveClass(/gl-on/);
  await page.locator('.hero__print').tap();
  expect(await page.evaluate(() => performance.getEntriesByType('resource').some(entry => new URL(entry.name).pathname.endsWith('/js/lens.js')))).toBe(false);
  await page.close();
});
