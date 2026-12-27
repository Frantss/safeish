# safeish

## 0.3.0

[All changes since 0.2.0](https://source.tanstack.com/@frantss/safeish/compare/10a7144f51...v0.3.0)

### Breaking changes

- **Ship Safeish as ES modules and remove `safeish/prefixed`.** ([56ae679](https://source.tanstack.com/@frantss/safeish/commit/56ae6798f4))

  The npm package ships ES modules only. Replace `const { safeish } = require('safeish')` with `import { safeish } from 'safeish'` in an ES module.

  The `safeish/prefixed` entry point was removed. Import `defineError`, `result`, `error`, `safeish`, and `unhandledCode` from `safeish` instead. Alias them on import if the names collide.

### Fixes

- Fix internal imports and declare public return types for JSR ([91751d9](https://source.tanstack.com/@frantss/safeish/commit/91751d9014))
- Show how to handle typed errors and exceptions in the README ([42f7cdf](https://source.tanstack.com/@frantss/safeish/commit/42f7cdf08a))

## 0.1.0

### Minor Changes

- ad71290: First release 🎉 !!
