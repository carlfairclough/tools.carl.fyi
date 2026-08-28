export interface DebouncedFunction<Arguments extends unknown[], Result> {
  (...args: Arguments): void;
  cancel(): void;
  flush(): Result | undefined;
  pending(): boolean;
}

/** Create a trailing-edge function that runs after calls become quiet.
 * @remarks The wrapper retains only the latest arguments and receiver. Use `cancel`, `flush`, and `pending` to control scheduled work.
 * @param fn - Function to invoke after the delay.
 * @param waitMs - Non-negative finite delay in milliseconds.
 * @returns A debounced callable with cancellation, flushing, and pending-state helpers.
 * @throws A `RangeError` when `waitMs` is negative or non-finite.
 * @example
 * const save = debounce((value: string) => console.log(value), 300);
 * save("draft");
 * if (save.pending()) save.flush();
 */
export function debounce<Arguments extends unknown[], Result>(
  fn: (...args: Arguments) => Result,
  waitMs: number,
): DebouncedFunction<Arguments, Result> {
  if (!Number.isFinite(waitMs) || waitMs < 0) throw new RangeError("waitMs must be non-negative and finite");
  let timer: ReturnType<typeof setTimeout> | undefined;
  let latestArgs: Arguments | undefined;
  let latestThis: unknown;
  const invoke = () => {
    if (!latestArgs) return undefined;
    const args = latestArgs;
    latestArgs = undefined;
    timer = undefined;
    return Reflect.apply(fn, latestThis, args) as Result;
  };
  const debounced = function (this: unknown, ...args: Arguments) {
    // A debounced method must invoke with the receiver from its latest call.
    // eslint-disable-next-line @typescript-eslint/no-this-alias
    latestThis = this;
    latestArgs = args;
    if (timer) clearTimeout(timer);
    timer = setTimeout(invoke, waitMs);
  } as DebouncedFunction<Arguments, Result>;
  debounced.cancel = () => {
    if (timer) clearTimeout(timer);
    timer = undefined;
    latestArgs = undefined;
  };
  debounced.flush = () => {
    if (timer) clearTimeout(timer);
    return invoke();
  };
  debounced.pending = () => timer !== undefined;
  return debounced;
}

export interface BackoffOptions {
  /** Number of retries after the initial attempt. @defaultValue `3` */
  retries?: number;
  /** Delay before the first retry, in milliseconds. @defaultValue `200` */
  baseDelayMs?: number;
  /** Multiplier applied for each subsequent retry. @defaultValue `2` */
  factor?: number;
  /** Upper bound for any delay, in milliseconds. @defaultValue `30000` */
  maxDelayMs?: number;
  /** Symmetric random variation from zero to one. @defaultValue `0.2` */
  jitter?: number;
  /** Random-number source used to make jitter testable. @defaultValue `Math.random` */
  random?: () => number;
  /** Injectable delay implementation. */
  sleep?: (milliseconds: number) => Promise<void>;
  /** Predicate that can stop retries for a particular error. */
  shouldRetry?: (error: unknown, attempt: number) => boolean;
  /** Callback invoked immediately before each retry delay. */
  onRetry?: (error: unknown, attempt: number, delayMs: number) => void;
  /** Abort signal checked before every attempt. */
  signal?: AbortSignal;
}

/** Calculate one bounded exponential-backoff delay.
 * @remarks `attempt` is zero-based. Jitter is clamped to the inclusive range from zero to one.
 * @param attempt - Zero-based retry index.
 * @param options - Timing, cap, jitter, and random-source settings.
 * @returns The rounded delay in milliseconds.
 * @throws A `RangeError` when `attempt` is not a non-negative integer.
 * @example
 * const delays = [0, 1, 2].map((attempt) => backoffDelay(attempt, { baseDelayMs: 250, jitter: 0 }));
 * // [250, 500, 1000]
 */
export function backoffDelay(
  attempt: number,
  options: Pick<BackoffOptions, "baseDelayMs" | "factor" | "maxDelayMs" | "jitter" | "random"> = {},
): number {
  if (!Number.isInteger(attempt) || attempt < 0) throw new RangeError("attempt must be a non-negative integer");
  const base = options.baseDelayMs ?? 200;
  const factor = options.factor ?? 2;
  const maximum = options.maxDelayMs ?? 30_000;
  const jitter = Math.min(1, Math.max(0, options.jitter ?? 0.2));
  const raw = Math.min(maximum, base * factor ** attempt);
  const random = options.random ?? Math.random;
  return Math.round(raw * (1 - jitter + random() * jitter * 2));
}

/** Retry an asynchronous operation with bounded exponential backoff.
 * @remarks The first call is attempt zero and does not wait. Injectable timing hooks make tests deterministic.
 * @param operation - Async operation receiving its zero-based attempt number.
 * @param options - Retry count, timing, cancellation, and lifecycle hooks.
 * @returns A promise for the first successful operation result.
 * @throws The last operation error, a cancellation reason, or an error from a supplied hook.
 * @example
 * const value = await withBackoff((attempt) => fetch(`/api/data?attempt=${attempt}`), {
 *   retries: 4,
 *   baseDelayMs: 250,
 * });
 */
export async function withBackoff<T>(
  operation: (attempt: number) => Promise<T>,
  options: BackoffOptions = {},
): Promise<T> {
  const retries = Math.max(0, Math.floor(options.retries ?? 3));
  const sleep = options.sleep ?? ((milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds)));
  for (let attempt = 0; ; attempt += 1) {
    if (options.signal?.aborted) throw options.signal.reason ?? new DOMException("Aborted", "AbortError");
    try {
      return await operation(attempt);
    } catch (error) {
      if (attempt >= retries || options.shouldRetry?.(error, attempt) === false) throw error;
      const delay = backoffDelay(attempt, options);
      options.onRetry?.(error, attempt + 1, delay);
      await sleep(delay);
    }
  }
}
