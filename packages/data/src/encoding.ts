/** Structural information derived from a Base64 payload. */
export interface Base64Info {
  /** The trimmed payload with internal whitespace removed. */
  data: string;
  /** The declared data-URL media type, or `null` for plain Base64. */
  mediaType: string | null;
  /** Whether the payload contains a URL-safe alphabet character. */
  urlSafe: boolean;
  /** The calculated decoded length in bytes. */
  byteLength: number;
}

/**
 * Inspect the shape and decoded byte length of Base64 or a Base64 data URL.
 *
 * @remarks
 * Trims surrounding whitespace, removes whitespace inside the payload, accepts
 * standard and URL-safe alphabet characters, and calculates length without
 * decoding. This is structural validation, not verification that the bytes
 * represent the declared media type.
 *
 * @param input - A plain Base64 payload or a `data:*;base64,` URL.
 * @returns The normalized payload, media type, alphabet flag, and byte length.
 * @throws `TypeError` for a non-Base64 data URL or invalid payload shape.
 *
 * @example
 * ```ts
 * inspectBase64("data:text/plain;base64,SGVsbG8=");
 * // => { data: "SGVsbG8=", mediaType: "text/plain", urlSafe: false, byteLength: 5 }
 * ```
 */
export function inspectBase64(input: string): Base64Info {
  let value = input.trim();
  let mediaType: string | null = null;
  const dataUrl = /^data:([^;,]*)(?:;[^,]*)*;base64,([\s\S]*)$/i.exec(value);
  if (value.startsWith("data:")) {
    if (!dataUrl) throw new TypeError("Data URL must contain Base64 data");
    mediaType = dataUrl[1] || null;
    value = dataUrl[2];
  }
  value = value.replace(/\s+/g, "");
  const urlSafe = /[-_]/.test(value);
  if (!value || !/^[A-Za-z0-9+/_-]*={0,2}$/.test(value) || /=[^=]/.test(value)) {
    throw new TypeError("Invalid Base64 input");
  }
  const padding = value.endsWith("==") ? 2 : value.endsWith("=") ? 1 : 0;
  const unpaddedLength = value.length - padding;
  if (unpaddedLength % 4 === 1 || (padding > 0 && value.length % 4 !== 0)) {
    throw new TypeError("Invalid Base64 length");
  }
  return { data: value, mediaType, urlSafe, byteLength: Math.floor((unpaddedLength * 6) / 8) };
}

/**
 * Calculate the decoded byte length of a Base64 payload without decoding it.
 *
 * @param input - A plain Base64 payload or Base64 data URL.
 * @returns The decoded byte length.
 * @throws `TypeError` under the same conditions as {@link inspectBase64}.
 *
 * @example
 * ```ts
 * base64ByteLength("SGVsbG8=");
 * // => 5
 * ```
 */
export function base64ByteLength(input: string): number {
  return inspectBase64(input).byteLength;
}
