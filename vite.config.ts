import { format } from '@frantss/config/format';
import { lint } from '@frantss/config/lint';
import { defineConfig } from 'vite-plus';

export default defineConfig({
  staged: {
    '*': 'vp check --no-error-on-unmatched-pattern --deny-warnings',
  },
  fmt: {
    ...format,
    ignorePatterns: ['dist/**', 'CHANGELOG.md'],
  },
  lint: {
    extends: [lint],
    ignorePatterns: ['dist/**'],
    jsPlugins: [{ name: 'vite-plus', specifier: 'vite-plus/oxlint-plugin' }],
    rules: {
      'vite-plus/prefer-vite-plus-imports': 'error',
    },
  },
  test: {
    include: ['test/**/*.spec.ts'],
    typecheck: {
      enabled: true,
    },
  },
  pack: {
    entry: {
      index: 'entries/index.ts',
    },
    format: ['esm'],
    fixedExtension: false,
    dts: true,
    sourcemap: true,
    attw: {
      profile: 'esm-only',
      level: 'error',
    },
  },
});
