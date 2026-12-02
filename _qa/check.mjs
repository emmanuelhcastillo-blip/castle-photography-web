import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { HtmlValidate } from 'html-validate';
import * as css from 'css-tree';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = file => readFileSync(resolve(root, file), 'utf8');
const production = 'https://emmanuelhcastillo-blip.github.io/castle-photography-web/';
const validator = new HtmlValidate({ extends: ['html-validate:recommended'] });
const files = ['index.html', 'privacidade.html', '404.html'];

for (const file of files) {
  const source = read(file);
  const report = await validator.validateString(source, file);
  if (!report.valid) {
    for (const result of report.results) {
      for (const error of result.messages) console.error(file + ':' + error.line, error.ruleId, error.message);
    }
    process.exitCode = 1;
  }
  const url = new URL(file === 'index.html' ? './' : file, production);
  const ids = new Set([...source.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]));
  for (const match of source.matchAll(/\b(href|src|action|content)="([^"]+)"/g)) {
    const [, attribute, target] = match;
    if (attribute === 'content' && !target.startsWith(production)) continue;
    if (!/^(?:\.?\.?\/|#|img\/|js\/|css\/|fonts\/|[\w.-]+\.(?:png|html|webmanifest)$|https:\/\/emmanuelhcastillo-blip\.github\.io\/castle-photography-web\/)/.test(target)) continue;
    const absolute = new URL(target, url);
    if (!absolute.href.startsWith(production)) continue;
    const path = decodeURIComponent(absolute.pathname.slice(new URL(production).pathname.length));
    assert.ok(existsSync(resolve(root, path || 'index.html')), file + ' references missing ' + target);
    if (absolute.hash && (!path || path === file)) {
      assert.ok(ids.has(absolute.hash.slice(1)), file + ' references missing anchor ' + target);
    }
  }
  for (const match of source.matchAll(/\b(?:srcset|imagesrcset)="([^"]+)"/g)) {
    for (const candidate of match[1].split(',')) {
      const path = candidate.trim().split(/\s+/)[0];
      assert.ok(existsSync(resolve(root, path)), file + ' references missing ' + path);
    }
  }
  for (const match of source.matchAll(/<script(?: type="application\/ld\+json")?>([\s\S]*?)<\/script>/g)) {
    if (match[0].startsWith('<script type=')) JSON.parse(match[1]);
    else new Function(match[1]);
  }
}

for (const folder of ['antigua', 'studio', 'studio-next', 'studio-v8']) {
  for (const file of readdirSync(resolve(root, folder), { recursive: true })) {
    if (!file.endsWith('.html')) continue;
    const path = folder + '/' + file;
    const robots = read(path).match(/<meta\b[^>]*\bname="robots"[^>]*>/i)?.[0];
    assert.match(robots || '', /\bnoindex\b/i, path + ' must remain excluded from indexing');
  }
}
const stylesheet = css.parse(read('css/castle.css'), { onParseError(error) { throw error; } });
css.walk(stylesheet, {
  visit: 'Url',
  enter(node) {
    if (!node.value.startsWith('../')) return;
    assert.ok(existsSync(resolve(root, 'css', node.value)), 'Missing stylesheet resource ' + node.value);
  }
});
for (const file of ['js/castle.js', 'js/lens.js']) {
  execFileSync(process.execPath, ['--check', resolve(root, file)], { stdio: 'inherit' });
}
for (const [, path] of read('sitemap.xml').matchAll(/<(?:image:)?loc>([^<]+)<\/(?:image:)?loc>/g)) {
  assert.ok(path.startsWith(production), 'Sitemap path must use the project origin');
  assert.ok(existsSync(resolve(root, path.slice(production.length) || 'index.html')), 'Missing sitemap resource ' + path);
}
JSON.parse(read('site.webmanifest'));
if (!process.exitCode) console.log('HTML, CSS, JS, metadata and project assets validated for ' + files.length + ' primary pages.');
