import { mkdir, readFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const url = process.env.CASTLE_URL || 'http://127.0.0.1:4173/castle-photography-web/';
const label = process.env.CASTLE_LABEL || 'local';
const reports = resolve('artifacts', 'lighthouse', label);
const cli = fileURLToPath(new URL('node_modules/lighthouse/cli/index.js', import.meta.url));
const categories = ['performance', 'accessibility', 'best-practices', 'seo'];
const metrics = ['largest-contentful-paint', 'cumulative-layout-shift', 'total-blocking-time'];
const values = Object.fromEntries([...categories, ...metrics].map(key => [key, []]));
await mkdir(reports, { recursive: true });

for (const run of [1, 2, 3]) {
  const output = resolve(reports, 'run-' + run + '.json');
  execFileSync(process.execPath, [
    cli, url, '--quiet', '--chrome-flags=--headless --no-sandbox --disable-dev-shm-usage',
    '--output=json', '--output-path=' + output, '--only-categories=' + categories.join(',')
  ], { stdio: 'inherit' });
  const data = JSON.parse(await readFile(output, 'utf8'));
  if (data.runtimeError) throw new Error(data.runtimeError.message);
  for (const key of categories) values[key].push(Math.round(100 * data.categories[key].score));
  for (const key of metrics) values[key].push(Number(data.audits[key].numericValue.toFixed(3)));
}
for (const [key, samples] of Object.entries(values)) {
  const median = [...samples].sort((left, right) => left - right)[1];
  console.log(key, samples.join(', '), 'median', median);
}
