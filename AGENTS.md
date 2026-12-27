# safeish

Read [the Home Repo instructions](../AGENTS.md) first. For a standalone checkout, use [frantss/oss](https://source.tanstack.com/@frantss/oss/blob/main/AGENTS.md).

## Terminology

- **Result**: the success value, `{ ok: true, data }`, built with `result`.
- **Error**: the failure value, `{ ok: false, error: { code, context, message } }`,
  built with `error` or an error definition.
- **Error definition**: the builder returned by `defineError`; carries `code`,
  `message`, optional `effect`, and the type-only `$context`.
- **Unhandled**: the error `safeish` returns when the wrapped function throws;
  code `~unhandled` unless a custom definition is passed.

## Documentation

- `readme.md` is the package's public documentation on npm and JSR. Update its
  Usage and API sections in the same change as any public API change, and keep
  its examples compiling against the current exports. Leave out
  implementation details and changelogs.
- JSDoc on exported functions is user-facing (shown in editors and on JSR). Keep
  it accurate to the signature when changing a public function.

## Writing code

- The public surface is the single entry point `entries/index.ts`, which
  re-exports `src/`. A new entry point also needs `package.json` `exports`,
  `jsr.json` `exports`, and `pack.entry` in `vite.config.ts`.
- Import with the `#src/*` and `#entries/*` aliases of `package.json`, with the file extension. Relative imports are errors.
- When `vp lint` reports a rule, find its guide with `grep -rl "<rule name>" node_modules/@frantss/config/rules` and read it before you fix the code.
- Public types use the `Safeish` prefix and live in `src/types.ts`.
- Tests live in `test/*.spec.ts`, import test APIs from `vite-plus/test`, and
  import the library through the entry points, as users would. Typecheck is
  on: assert inferred types with `assertType` alongside runtime assertions,
  since the inferred error-code union is the product.

Run `pnpm run verify` before landing.

## Releases

Naus reads Conventional Commits and `naus.json`. Use `feat:` for features and `fix:` for fixes. For a breaking change, add `!` and explain the migration in a `BREAKING CHANGE:` footer.

Run Naus from the OSS monorepo root. Safeish supplies its release policy in `naus.json` and its checks in `pnpm run verify`.
