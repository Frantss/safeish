import type { SafeishError } from '#src/types.ts';

/**
 * Creates a `SafeishError` object representing a failed outcome ("Err").
 * Prefer using the factory from `defineError` for consistency and effects.
 *
 * @param code The string identifier for the error.
 * @param context The contextual data for this error instance.
 * @param message The pre-formatted error message string.
 * @returns A `SafeishError` object.
 *
 * @example
 * ```typescript
 * const validationError = error(
 *   'VALIDATION_FAILED',
 *   { field: 'email' },
 *   'Invalid email format'
 * );
 * // { type: 'error', code: 'VALIDATION_FAILED', ... }
 * ```
 */
export const error = <Code extends string, Context>(
  code: Code,
  context: Context,
  message: string,
): SafeishError<Code, Context> => {
  return {
    ok: false,
    error: {
      code,
      context,
      message,
    },
  };
};
