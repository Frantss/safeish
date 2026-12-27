import { defineError, result, safeish } from '#entries/index.ts';

const errors = {
  greater_than_50: defineError({
    code: 'greater_than_50',
    message: (context: number) => `Value ${context} is greater than 50`,
  }),

  greater_than_80: defineError({
    code: 'greater_than_80',
    message: () => 'Value is greater than 80',
  }),
};

console.log(errors.greater_than_50.code);
console.log(errors.greater_than_50.message(0.6));
export type ErrorContext = typeof errors.greater_than_50.$context;

const someFunctionThatMightFail = safeish(() => {
  const value = Math.random();

  if (value > 0.8) return errors.greater_than_80();
  if (value > 0.5) return errors.greater_than_50(value);

  return result(value);
});

const outcome = someFunctionThatMightFail();

if (outcome.ok) {
  console.log(outcome.data); // number
} else {
  console.log(outcome.error.code); // 'greater_than_50' | 'greater_than_80' | '~unhandled'
  console.log(outcome.error.message); // string

  if (outcome.error.code === 'greater_than_50') {
    console.log(outcome.error.context); // number
  } else if (outcome.error.code === 'greater_than_80') {
    console.log(outcome.error.context); // undefined
  } else {
    console.log(outcome.error.code); // '~unhandled'
    console.log(outcome.error.context); // unknown
  }
}
