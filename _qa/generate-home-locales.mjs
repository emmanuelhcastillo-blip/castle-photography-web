// Generate the static home variants from the original HTML and runtime dictionaries.
// No hosted URLs are requested. Run again after changing the home or its translations.
import { readFile, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const read = (file) => readFile(new URL('../' + file, import.meta.url), 'utf8');
const [html, i18n, links, members] = await Promise.all([
  'index.html', 'js/i18n.js', 'js/locale-links.js', 'js/members-copy.js'
].map(read));
const browser = await chromium.launch({ executablePath: process.env.CASTLE_CHROMIUM });
const host = 'https://castlecreative.pro';
const imageAlts = JSON.parse(await readFile(new URL('./home-image-alts.json', import.meta.url), 'utf8'));
try {
  for (const lang of ['es', 'en']) {
    const page = await browser.newPage();
    await page.route('**/*', route => route.request().isNavigationRequest()
      ? route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>Build</title>' })
      : route.abort());
    await page.goto(host + '/');
    await page.evaluate(({ html, lang }) => {
      document.documentElement.replaceWith(new DOMParser().parseFromString(html, 'text/html').documentElement);
      document.documentElement.dataset.lang = lang;
      document.documentElement.lang = lang;
    }, { html, lang });
    // Reuse only the translation sources, never the general website or vendor scripts.
    for (const source of [i18n, links, members]) await page.evaluate(source);
    const output = await page.evaluate(({ lang, host, imageAlts }) => {
      const root = document.documentElement;
      const t = window.CASTLE_I18N.t;
      root.dataset.routeLocale = lang;
      const path = '/' + lang + '/';
      const set = (selector, attr, value) => document.querySelector(selector).setAttribute(attr, value);
      set('link[rel=canonical]', 'href', host + path);
      set('meta[property="og:url"]', 'content', host + path);
      set('meta[property="og:locale"]', 'content', lang === 'es' ? 'es_ES' : 'en_US');
      document.querySelectorAll('meta[property="og:locale:alternate"]').forEach((m, index) => {
        m.content = index === 0 ? 'pt_BR' : (lang === 'es' ? 'en_US' : 'es_ES');
      });
      for (const network of ['og', 'twitter']) {
        const key = network === 'og' ? 'property' : 'name';
        set(`meta[${key}="${network}:title"]`, 'content', t('_title'));
        set(`meta[${key}="${network}:description"]`, 'content', t('_desc'));
      }
      set('meta[property="og:image:alt"]', 'content', lang === 'es'
        ? 'Logotipo de Castle Photography y retrato con vestido rojo en un muelle'
        : 'Castle Photography logo and portrait in a red dress on a pier');
      document.querySelector('.langpick__cur').textContent = lang.toUpperCase();
      set('.langpick summary', 'aria-label', t('_lang'));
      set('.foot__links', 'aria-label', lang === 'es' ? 'Información legal' : 'Legal');
      for (const img of document.querySelectorAll('img[alt]:not([alt=""])')) {
        const name = new URL(img.getAttribute('src'), location.href).pathname.split('/').at(-1);
        const alt = imageAlts[name]?.[lang === 'es' ? 0 : 1];
        if (!alt) throw new Error('Missing translated alt for ' + name);
        img.alt = alt;
      }

      set('footer nav[aria-label="Serviços Castle Creative"]', 'aria-label',
        lang === 'es' ? 'Servicios de Castle Creative' : 'Castle Creative services');
      const structured = document.querySelector('script[type="application/ld+json"]');
      const graph = JSON.parse(structured.textContent);
      graph['@graph'].push({ '@type': 'WebPage', '@id': host + path + '#page',
        url: host + path, name: t('_title'), description: t('_desc'), inLanguage: lang,
        isPartOf: { '@id': host + '/#site' }, about: { '@id': host + '/#business' } });
      structured.textContent = '\n' + JSON.stringify(graph, null, 2) + '\n';
      const toLocalUrl = value => {
        if (value.startsWith(host + '/')) return value.slice(host.length);
        if (!value || /^(?:[a-z][a-z0-9+.-]*:|[\/#?])/i.test(value)) return value;
        return '/' + value.replace(/^\.\//, '');
      };
      for (const attr of ['href', 'src', 'poster']) {
        document.querySelectorAll('[' + attr + ']').forEach(el => {
          if (el.matches('head link[rel=canonical], head link[rel=alternate]')) return;
          el.setAttribute(attr, toLocalUrl(el.getAttribute(attr)));
        });
      }
      for (const attr of ['srcset', 'imagesrcset']) {
        document.querySelectorAll('[' + attr + ']').forEach(el => {
          const value = el.getAttribute(attr);
          if (/data:/i.test(value)) throw new Error('Unsupported inline URL in ' + attr);
          el.setAttribute(attr, value.split(',').map(item => {
            const [url, ...size] = item.trim().split(/\s+/);
            return [toLocalUrl(url), ...size].join(' ');
          }).join(', '));
        });
      }
      return '<!DOCTYPE html>\n<!-- Generated by _qa/generate-home-locales.mjs; edit index.html and translation sources. -->\n' + root.outerHTML + '\n';
    }, { lang, host, imageAlts });
    const file = new URL('../' + lang + '/index.html', import.meta.url);
    if (process.argv.includes('--check')) {
      if (await readFile(file, 'utf8') !== output) throw new Error(lang + ': regenerate the static home');
    } else {
      await writeFile(file, output);
    }
    await page.close();
  }
} finally {
  await browser.close();
}
