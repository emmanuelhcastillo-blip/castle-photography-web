import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
const root = fileURLToPath(new URL('../', import.meta.url));
const read = path => readFileSync(resolve(root,path),'utf8');
for (const path of ['index.html','simple.html','privacidade.html','termos.html','404.html']) {
  const source = read(path);
  const policy = source.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)">/)?.[1];
  assert.ok(policy, path + ': missing CSP');
  const scripts = policy.split('; ').find(part => part.startsWith('script-src '));
  assert.ok(scripts?.includes("'self'"));
  assert.doesNotMatch(scripts, /'unsafe-inline'|'unsafe-eval'|\*/);
  assert.ok(policy.includes("object-src 'none'") && policy.includes("base-uri 'none'"));
  for (const match of source.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    assert.ok(source.indexOf(policy) < match.index, path + ': CSP must precede scripts');
    if (/\bsrc\s*=/.test(match[1])) continue;
    const digest = createHash('sha256').update(match[2].replace(/\r\n?/g,'\n')).digest('base64');
    assert.ok(scripts.includes("'sha256-"+digest+"'"), path + ': stale inline script hash');
  }
  assert.doesNotMatch(source, /<[^>]+\son(?:click|load|error|submit|mouseover|focus)\s*=/i);
}
for (const path of ['js/castle.js','js/i18n.js','js/book.js']) {
  assert.doesNotMatch(read(path), /\.innerHTML\s*=|\.outerHTML\s*=|\binsertAdjacentHTML\s*\(/);
  execFileSync(process.execPath,['--check',resolve(root,path)],{stdio:'inherit'});
}
console.log('Primary page CSP policies, hashes, event-handler restrictions and JavaScript syntax validated.');
