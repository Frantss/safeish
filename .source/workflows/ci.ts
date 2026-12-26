// @ts-expect-error Source supplies this virtual module when it plans the workflow.
import { defineWorkflow, pullRequest, push, setup } from '@tanstack-source/ci';

const shared = [
  '.source/workflows/**',
  'entries/**',
  'src/**',
  'package.json',
  'pnpm-lock.yaml',
  'pnpm-workspace.yaml',
  'tsconfig.json',
  'vite.config.ts',
  '.gitignore',
];

export default defineWorkflow('ci', {
  on: [pullRequest({ branches: ['main'] }), push({ branches: ['main'] })],
}).job('verify', {
  size: 'small',
  egress: ['registry.npmjs.org', 'github.com', 'release-assets.githubusercontent.com'],
  steps: [
    setup.pnpm(),
    {
      name: 'Audit dependencies',
      run: `pnpm audit &
        advisories=$!
        result=0
        pnpm audit signatures || result=$?
        wait "$advisories" || result=$?
        exit "$result"`,
    },
    { name: 'Install', run: 'pnpm install --frozen-lockfile' },
    {
      name: 'Check and test',
      run: 'pnpm run --parallel "/^(check:format|check:rules|check:types|check:jsr|test)$/"',
      cache: {
        inputs: [
          ...shared,
          'test/**',
          'examples/**',
          '*.md',
          'jsr.json',
          'LICENSE',
          'scripts/check-jsr.mjs',
          '.changeset/**',
          '.github/**',
          'lefthook.yml',
          'oss.json',
          'scripts/install-hooks.mjs',
          'scripts/test-bundles.mjs',
        ],
      },
    },
    {
      name: 'Validate tarball',
      run: 'sh test/packed.sh',
      cache: {
        inputs: [...shared, 'test/packed.sh', 'scripts/test-bundles.mjs', 'readme.md', 'LICENSE'],
        outputs: ['dist'],
      },
    },
  ],
});
