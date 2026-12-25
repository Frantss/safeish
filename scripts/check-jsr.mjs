import assert from 'node:assert/strict';
import jsr from '../jsr.json' with { type: 'json' };
import npm from '../package.json' with { type: 'json' };

assert.equal(jsr.name, '@frantss/safeish');
assert.equal(jsr.version, npm.version, 'Update jsr.json to match the version in package.json.');
assert.equal(jsr.exports['.'], './entries/index.ts');
