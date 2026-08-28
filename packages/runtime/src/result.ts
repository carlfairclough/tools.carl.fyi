export type Result<T, E> = { ok: true; value: T } | { ok: false; error: E };

export const ok = <T>(value: T): Result<T, never> => ({ ok: true, value });
export const err = <E>(error: E): Result<never, E> => ({ ok: false, error });
export const isOk = <T, E>(result: Result<T, E>): result is { ok: true; value: T } => result.ok;
export const isErr = <T, E>(result: Result<T, E>): result is { ok: false; error: E } => !result.ok;

export function fromThrowable<T, E = unknown>(operation: () => T, mapError?: (error: unknown) => E): Result<T, E> {
  try { return ok(operation()); }
  catch (error) { return err(mapError ? mapError(error) : error as E); }
}

export async function fromPromise<T, E = unknown>(operation: Promise<T> | (() => Promise<T>), mapError?: (error: unknown) => E): Promise<Result<T, E>> {
  try { return ok(await (typeof operation === "function" ? operation() : operation)); }
  catch (error) { return err(mapError ? mapError(error) : error as E); }
}
