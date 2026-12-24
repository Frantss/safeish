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
  egress: ['registry.npmjs.org'],
  steps: [
    setup.pnpm(),
    { name: 'Install', run: 'pnpm install --frozen-lockfile' },
    {
      name: 'Check and test',
      run: 'pnpm run --parallel "/^(check:format|check:rules|check:types|test)$/"',
      cache: {
        inputs: [
          ...shared,
          'test/**',
          'examples/**',
          '*.md',
          'jsr.json',
          '.changeset/**',
          '.github/**',
          '.vite-hooks/pre-commit',
        ],
      },
    },
    {
      name: 'Validate tarball',
      run: 'pnpm run test:packed',
      cache: {
        inputs: [...shared, 'test/packed.sh', 'readme.md', 'LICENSE'],
        outputs: ['dist'],
      },
    },
  ],
});
