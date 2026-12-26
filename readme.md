# Safeish

Handle failures as typed return values in TypeScript. Safeish tracks the error codes a synchronous function can return, including exceptions it throws.

```sh
npm install safeish
```

## Usage

In an ES module, define an error and return it when a value exceeds the limit:

```ts
import { defineError, result, safeish } from 'safeish';

const tooLarge = defineError({
  code: 'too_large',
  message: (value: number) => `${value} is larger than 100`,
});

const checkLimit = safeish((value: number) => {
  if (value > 100) return tooLarge(value);
  return result(value);
});

const checked = checkLimit(150);
if (checked.ok) {
  console.log(checked.data);
} else if (checked.error.code === 'too_large') {
  console.log(checked.error.context);
} else {
  console.error(checked.error.message);
}
```

The `message` parameter sets the type of `context`. Here the `too_large` branch gets a number. If the function throws, the default `~unhandled` error carries the thrown value as `unknown`.

## API

- `defineError({ code, message, effect? })` creates a reusable error builder. Safeish runs the optional effect each time you build the error and does not await it.
- `result(data)` returns `{ ok: true, data }`.
- `error(code, context, message)` returns `{ ok: false, error: { code, context, message } }`.
- `safeish(fn, unhandled?)` wraps a synchronous function. Pass a second error definition to customize how it handles exceptions.
- `unhandledCode` holds the default code, `~unhandled`.

Types: `SafeishResult<Data>`, `SafeishError<Code, Context>` and `SafeishErrorDefinition<Code, Context>`.
