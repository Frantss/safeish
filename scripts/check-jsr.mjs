import assert from 'node:assert/strict';
import jsr from '../jsr.json' with { type: 'json' };
import npm from '../package.json' with { type: 'json' };

assert.equal(jsr.name, '@frantss/safeish');
assert.equal(jsr.license, npm.license);
assert.equal(jsr.exports['.'], './entries/index.ts');
assert.equal(jsr.version, npm.version, 'Naus must prepare package.json and jsr.json together.');
