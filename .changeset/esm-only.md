---
'safeish': minor
---

Breaking change: the npm package now ships ES modules only. Replace `const { safeish } = require('safeish')` with `import { safeish } from 'safeish'` in an ES module.
