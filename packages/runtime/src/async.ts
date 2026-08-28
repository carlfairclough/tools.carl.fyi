export interface DebouncedFunction<Arguments extends unknown[], Result> {
  (...args: Arguments): void;
  cancel(): void;
  flush(): Result | undefined;
  pending(): boolean;
}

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
  debounced.cancel = () => { if (timer) clearTimeout(timer); timer = undefined; latestArgs = undefined; };
  debounced.flush = () => { if (timer) clearTimeout(timer); return invoke(); };
  debounced.pending = () => timer !== undefined;
  return debounced;
}

export interface BackoffOptions {
  retries?: number;
  baseDelayMs?: number;
  factor?: number;
  maxDelayMs?: number;
  jitter?: number;
  random?: () => number;
  sleep?: (milliseconds: number) => Promise<void>;
  shouldRetry?: (error: unknown, attempt: number) => boolean;
  onRetry?: (error: unknown, attempt: number, delayMs: number) => void;
  signal?: AbortSignal;
}

export function backoffDelay(attempt: number, options: Pick<BackoffOptions, "baseDelayMs" | "factor" | "maxDelayMs" | "jitter" | "random"> = {}): number {
  if (!Number.isInteger(attempt) || attempt < 0) throw new RangeError("attempt must be a non-negative integer");
  const base = options.baseDelayMs ?? 200;
  const factor = options.factor ?? 2;
  const maximum = options.maxDelayMs ?? 30_000;
  const jitter = Math.min(1, Math.max(0, options.jitter ?? 0.2));
  const raw = Math.min(maximum, base * factor ** attempt);
  const random = options.random ?? Math.random;
  return Math.round(raw * (1 - jitter + random() * jitter * 2));
}

export async function withBackoff<T>(operation: (attempt: number) => Promise<T>, options: BackoffOptions = {}): Promise<T> {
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
