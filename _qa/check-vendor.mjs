import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';

const vendor = new URL('../js/vendor/', import.meta.url);
const packages = JSON.parse(readFileSync(new URL('vendor-lock.json', import.meta.url), 'utf8'));
const expected = packages.flatMap(pkg => pkg.files.map(file => file.name)).sort();
const existing = readdirSync(vendor).filter(name => name.endsWith('.js')).sort();
assert.deepEqual(existing, expected, 'Every vendored JS file must have a recorded version and hash');

for (const pkg of packages) {
  for (const file of pkg.files) {
    const bytes = readFileSync(new URL(file.name, vendor));
    const hash = createHash('sha256').update(bytes).digest('hex');
    assert.equal(hash, file.sha256, `Unexpected contents in ${file.name}`);
    console.log(`${file.name} matches ${pkg.package}@${pkg.version}`);
  }
}
