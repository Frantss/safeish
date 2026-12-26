# Safeish

Handle failures as typed return values in TypeScript.

A synchronous function returns a result or an error. Check `ok` to tell them apart, then narrow on `error.code` to get the context for each failure. Safeish includes exceptions in the same union.

```sh
npm install safeish
```

## Usage

Save this as `quantity.ts`. A quantity must be a positive integer. A malformed JSON document can also fail before the validation runs.

```ts
import { defineError, result, safeish } from 'safeish';

const invalidQuantity = defineError({
  code: 'invalid_quantity',
  message: (value: number) => `Expected a positive integer, got ${value}`,
});

const readQuantity = safeish((text: string) => {
  const value: unknown = JSON.parse(text);
  if (typeof value !== 'number') throw new TypeError('Expected a number');
  if (!Number.isInteger(value) || value < 1) return invalidQuantity(value);
  return result(value);
});

for (const input of ['3', '-1', '{']) {
  const quantity = readQuantity(input);

  if (quantity.ok) {
    console.log('Quantity:', quantity.data);
  } else if (quantity.error.code === 'invalid_quantity') {
    console.log('Rejected:', quantity.error.context);
  } else {
    const cause = quantity.error.context;
    console.log(quantity.error.code, cause instanceof Error ? cause.name : cause);
  }
}
```

Run `bun quantity.ts`. The first input returns `3`. The second returns `invalid_quantity` with `-1` as its context. The third makes `JSON.parse` throw a `SyntaxError`, which Safeish returns as `~unhandled`.

The parameter of `message` gives `invalid_quantity` its `number` context. A thrown value can be anything, so the `~unhandled` context is `unknown`.

## API

| Export          | Signature                                                 | Description                                                                                                 |
| --------------- | --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `defineError`   | `({ code, message, effect? }) => ErrorDefinition`         | Creates an error builder. The builder also exposes `code`, `message`, and a type-only `$context`.           |
| `result`        | `(data) => SafeishResult<Data>`                           | Creates a success value.                                                                                    |
| `error`         | `(code, context, message) => SafeishError<Code, Context>` | Creates an error without a definition. Prefer `defineError`, which keeps codes consistent and runs effects. |
| `safeish`       | `(fn, unhandled?) => (...args) => Output`                 | Wraps a function that returns results or errors, and converts anything it throws into an unhandled error.   |
| `unhandledCode` | `'~unhandled'`                                            | The default code for thrown exceptions.                                                                     |

Types: `SafeishResult<Data>`, `SafeishError<Code, Context>`, `SafeishErrorDefinition<Code, Context>`.

To give exceptions a domain-specific code, add this to `quantity.ts`. The second argument to `safeish` defines the error for a failed JSON parse:

```ts
const unreadable = defineError({
  code: 'unreadable',
  message: (cause: unknown) => `Cannot read JSON: ${String(cause)}`,
});

const readJson = safeish((text: string) => result(JSON.parse(text) as unknown), unreadable);
const parsed = readJson('{');
if (!parsed.ok) console.log(parsed.error.code);
```

Safeish wraps synchronous functions only. It calls an error definition's optional `effect` whenever you build that error and does not await its return value.

Inspired by [neverthrow](https://github.com/supermacro/neverthrow) and [ts-results](https://github.com/vultix/ts-results).
