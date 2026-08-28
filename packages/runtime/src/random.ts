export const READABLE_CODE_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

export interface RandomStringOptions {
  /** Number of characters to return. @defaultValue `16` */
  length?: number;
  /** Unique characters available for selection. */
  alphabet?: string;
  /** Injectable cryptographic byte source for deterministic tests. */
  randomBytes?: (length: number) => Uint8Array;
}

export function randomString(options: RandomStringOptions = {}): string {
  const length = options.length ?? 16;
  const alphabet = [...(options.alphabet ?? "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789")];
  if (!Number.isInteger(length) || length < 1 || length > 4096)
    throw new RangeError("length must be between 1 and 4096");
  if (alphabet.length < 2 || alphabet.length > 256 || new Set(alphabet).size !== alphabet.length)
    throw new TypeError("alphabet must contain 2 to 256 unique characters");
  const randomBytes = options.randomBytes ?? ((size) => globalThis.crypto.getRandomValues(new Uint8Array(size)));
  const ceiling = 256 - (256 % alphabet.length);
  let output = "";
  while ([...output].length < length) {
    const bytes = randomBytes(Math.max(16, length - [...output].length));
    for (const byte of bytes) {
      if (byte >= ceiling) continue;
      output += alphabet[byte % alphabet.length];
      if ([...output].length === length) break;
    }
  }
  return output;
}

/** Generate an unbiased human-readable random code.
 * @remarks The alphabet omits visually ambiguous characters; rejection sampling avoids modulo bias.
 * @param length - Number of characters to generate.
 * @param options - Optional injectable random-byte source.
 * @returns A cryptographically random code from `READABLE_CODE_ALPHABET`.
 * @throws A `RangeError` when length is outside one to 4096.
 * @example
 * const inviteCode = randomCode(8);
 * // e.g. "7KMW3QPX"
 */
export function randomCode(length = 8, options: Omit<RandomStringOptions, "length" | "alphabet"> = {}): string {
  return randomString({ ...options, length, alphabet: READABLE_CODE_ALPHABET });
}
