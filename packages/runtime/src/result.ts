export type Result<T, E> = { ok: true; value: T } | { ok: false; error: E };

export const ok = <T>(value: T): Result<T, never> => ({ ok: true, value });
export const err = <E>(error: E): Result<never, E> => ({ ok: false, error });
export const isOk = <T, E>(result: Result<T, E>): result is { ok: true; value: T } => result.ok;
export const isErr = <T, E>(result: Result<T, E>): result is { ok: false; error: E } => !result.ok;

/** Capture a synchronous exception in a typed `Result`.
 * @remarks Successful values and mapped failures are returned as serialisable discriminated unions.
 * @param operation - Synchronous operation to execute once.
 * @param mapError - Optional conversion from an unknown thrown value to the desired error type.
 * @returns An `ok` result with the value or an `error` result with the captured failure.
 * @example
 * const parsed = fromThrowable(() => JSON.parse('{"ok":true}'), String);
 * if (parsed.ok) console.log(parsed.value);
 */
export function fromThrowable<T, E = unknown>(operation: () => T, mapError?: (error: unknown) => E): Result<T, E> {
  try {
    return ok(operation());
  } catch (error) {
    return err(mapError ? mapError(error) : (error as E));
  }
}

/** Capture a rejected promise in a typed `Result`.
 * @remarks Passing a function defers execution until the wrapper runs; passing a promise captures it directly.
 * @param operation - Promise or promise-producing function to await.
 * @param mapError - Optional conversion from an unknown rejection to the desired error type.
 * @returns A promise for an `ok` value or captured `error` result.
 * @example
 * const response = await fromPromise(() => fetch("/api/status"), String);
 * if (!response.ok) console.error(response.error);
 */
export async function fromPromise<T, E = unknown>(
  operation: Promise<T> | (() => Promise<T>),
  mapError?: (error: unknown) => E,
): Promise<Result<T, E>> {
  try {
    return ok(await (typeof operation === "function" ? operation() : operation));
  } catch (error) {
    return err(mapError ? mapError(error) : (error as E));
  }
}
