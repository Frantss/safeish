import { match } from 'ts-pattern';
import { defineError, result, safeish } from '~/entries/index';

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

const someFunctionThatMightFail = safeish(() => {
  const value = Math.random();

  if (value > 0.8) return errors.greater_than_80();
  if (value > 0.5) return errors.greater_than_50(value);

  return result(value);
});

const outcome = someFunctionThatMightFail();

match(outcome)
  .with({ ok: true }, ({ data }) => {
    console.log(data);
  })
  .with({ error: { code: 'greater_than_50' } }, (error) => {
    console.log(error.error.context); // number
  })
  .with({ error: { code: 'greater_than_80' } }, (error) => {
    console.log(error.error.context); // undefined
  })
  .with({ error: { code: '~unhandled' } }, (error) => {
    console.log(error.error.context); // unknown
  })
  .exhaustive();
