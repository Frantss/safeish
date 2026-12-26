set -eu

node_modules/.bin/vp pack

dir=$(mktemp -d "${TMPDIR:-/tmp}/safeish.XXXXXXXX")
trap 'rm -rf "$dir"' EXIT
root=$PWD
tsc="$PWD/node_modules/.bin/tsc"
pnpm --ignore-scripts pack --out "$dir/safeish.tgz"
cd "$dir"
printf '{"private":true}\n' > package.json
npm install --offline --no-audit --no-fund --ignore-scripts --no-package-lock ./safeish.tgz
node "$root/scripts/test-bundles.mjs"

node --input-type=module <<'JS'
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

const pkg = JSON.parse(readFileSync('node_modules/safeish/package.json', 'utf8'));
assert.equal(pkg.type, 'module');
assert.deepEqual(pkg.exports['.'], {
  types: './dist/index.d.ts',
  import: './dist/index.js',
});
assert.deepEqual(readdirSync('node_modules/safeish/dist').sort(), [
  'index.d.ts', 'index.js', 'index.js.map',
]);
JS

cat > consumer.mts <<'TS'
import { defineError, error, result, safeish, unhandledCode } from 'safeish';
import type { SafeishResult } from 'safeish';

const value: SafeishResult<number> = result(42);
const run = safeish((fail: boolean) => {
  if (fail) throw new Error('failed');
  return value;
});
const success = run(false);
if (!success.ok || success.data !== 42) throw new Error('Invalid result');
const failure = run(true);
if (failure.ok || failure.error.code !== unhandledCode) throw new Error('Invalid error');
if (typeof defineError !== 'function' || typeof error !== 'function') throw new Error('Missing exports');
TS

"$tsc" --strict --module NodeNext --target ES2022 --lib ES2022 consumer.mts
node consumer.mjs
