export type HashInput = string | ArrayBuffer | Uint8Array;

/** Hash text or bytes with SHA-256 and encode the digest as lowercase hexadecimal.
 * @remarks The input is copied before Web Crypto receives it, so callers may safely reuse their original buffer.
 * @param input - UTF-8 text, an `ArrayBuffer`, or a typed byte array.
 * @returns A promise for the 64-character hexadecimal digest.
 * @example
 * const key = await sha256Hex("Useful things for making things.");
 * console.log(key.length); // 64
 */
export async function sha256Hex(input: HashInput): Promise<string> {
  const source = typeof input === "string" ? new TextEncoder().encode(input) : new Uint8Array(input);
  const data = new Uint8Array(source.byteLength);
  data.set(source);
  const digest = await globalThis.crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export interface AsyncCache<Value> {
  get(key: string): Value | undefined | Promise<Value | undefined>;
  set(key: string, value: Value): void | Promise<void>;
}

export class MemoryCache<Value> implements AsyncCache<Value> {
  readonly #values = new Map<string, { value: Value; expiresAt: number }>();
  readonly #maxEntries: number;
  readonly #ttlMs: number;

  constructor(options: { maxEntries?: number; ttlMs?: number } = {}) {
    this.#maxEntries = options.maxEntries ?? 100;
    this.#ttlMs = options.ttlMs ?? Number.POSITIVE_INFINITY;
    if (!Number.isInteger(this.#maxEntries) || this.#maxEntries < 1)
      throw new RangeError("maxEntries must be positive");
    if (!(this.#ttlMs > 0)) throw new RangeError("ttlMs must be greater than zero");
  }

  get(key: string): Value | undefined {
    const entry = this.#values.get(key);
    if (!entry) return undefined;
    if (entry.expiresAt <= Date.now()) {
      this.#values.delete(key);
      return undefined;
    }
    this.#values.delete(key);
    this.#values.set(key, entry);
    return entry.value;
  }

  set(key: string, value: Value): void {
    this.#values.delete(key);
    this.#values.set(key, { value, expiresAt: Date.now() + this.#ttlMs });
    while (this.#values.size > this.#maxEntries) this.#values.delete(this.#values.keys().next().value!);
  }

  clear(): void {
    this.#values.clear();
  }
}

/** Wrap an async function with read-through caching and in-flight deduplication. */
export function createCachedAsyncFunction<Arguments extends readonly unknown[], Value>(
  operation: (...args: Arguments) => Promise<Value>,
  options: { cache: AsyncCache<Value>; key: (...args: Arguments) => string | Promise<string> },
): (...args: Arguments) => Promise<Value> {
  const pending = new Map<string, Promise<Value>>();
  return async (...args) => {
    const key = await options.key(...args);
    const cached = await options.cache.get(key);
    if (cached !== undefined) return cached;
    const existing = pending.get(key);
    if (existing) return existing;
    const request = operation(...args)
      .then(async (value) => {
        await options.cache.set(key, value);
        return value;
      })
      .finally(() => pending.delete(key));
    pending.set(key, request);
    return request;
  };
}
