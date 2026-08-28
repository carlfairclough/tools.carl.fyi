export const READABLE_CODE_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

export interface RandomStringOptions {
  length?: number;
  alphabet?: string;
  randomBytes?: (length: number) => Uint8Array;
}

export function randomString(options: RandomStringOptions = {}): string {
  const length = options.length ?? 16;
  const alphabet = [...(options.alphabet ?? "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789")];
  if (!Number.isInteger(length) || length < 1 || length > 4096) throw new RangeError("length must be between 1 and 4096");
  if (alphabet.length < 2 || alphabet.length > 256 || new Set(alphabet).size !== alphabet.length) throw new TypeError("alphabet must contain 2 to 256 unique characters");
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

export function randomCode(length = 8, options: Omit<RandomStringOptions, "length" | "alphabet"> = {}): string {
  return randomString({ ...options, length, alphabet: READABLE_CODE_ALPHABET });
}
