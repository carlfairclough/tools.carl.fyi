const ETHEREUM_ADDRESS = /^0x[0-9a-fA-F]{40}$/;

export interface TruncateIdentifierOptions {
  head?: number;
  tail?: number;
  separator?: string;
}

export interface EthereumAddressOptions {
  /** Number of leading address characters to preserve. @defaultValue `6` */
  leadingChars?: number;
  /** Number of trailing address characters to preserve. @defaultValue `4` */
  trailingChars?: number;
  /** Separator inserted between preserved sections. @defaultValue `"…"` */
  break?: string;
}

export type TruncateEthereumAddressOptions = EthereumAddressOptions;

export function truncateIdentifier(value: string, options: TruncateIdentifierOptions = {}): string {
  const head = options.head ?? 6;
  const tail = options.tail ?? 4;
  const separator = options.separator ?? "…";
  if (!Number.isInteger(head) || head < 0 || !Number.isInteger(tail) || tail < 0) {
    throw new RangeError("head and tail must be non-negative integers");
  }
  if (value.length <= head + tail) return value;
  const leading = head === 0 ? "" : value.slice(0, head);
  const trailing = tail === 0 ? "" : value.slice(-tail);
  return `${leading}${separator}${trailing}`;
}

export function isEthereumAddress(value: unknown): value is `0x${string}` {
  return typeof value === "string" && ETHEREUM_ADDRESS.test(value);
}

export function ethereumAddressStorageKey(address: string): string {
  const value = address.trim();
  if (!isEthereumAddress(value)) throw new TypeError("Invalid Ethereum address");
  return value.toLowerCase();
}

/** Validate and truncate an Ethereum address for compact display.
 * @remarks Validation requires `0x` followed by exactly 40 hexadecimal characters. The original casing is preserved in the display value.
 * @param address - Ethereum address to validate and display.
 * @param options - Counts of leading and trailing characters plus separator text.
 * @returns The original address when already short enough, otherwise its compact representation.
 * @throws A `TypeError` for an invalid address or `RangeError` for invalid character counts.
 * @example
 * const display = ethereumAddress("0x1234567890abcdef1234567890ABCDEF12345678", {
 *   leadingChars: 6,
 *   trailingChars: 4,
 * });
 */
export function ethereumAddress(
  address: string,
  options: EthereumAddressOptions = {},
): string {
  const value = address.trim();
  if (!isEthereumAddress(value)) throw new TypeError("Invalid Ethereum address");
  return truncateIdentifier(value, {
    head: options.leadingChars ?? 6,
    tail: options.trailingChars ?? 4,
    separator: options.break ?? "…",
  });
}

export function truncateEthereumAddress(
  address: string,
  options: TruncateEthereumAddressOptions = {},
): string {
  return ethereumAddress(address, options);
}

export type BlockExplorerResource = "address" | "tx" | "token" | "block";

/** Build an HTTP(S) block-explorer URL for a resource identifier.
 * @remarks Existing explorer path prefixes are preserved and the identifier is percent-encoded as one path segment.
 * @param explorerUrl - HTTP(S) base URL for the explorer.
 * @param resource - Explorer resource kind.
 * @param identifier - Address, transaction hash, token, or block identifier.
 * @returns A serialised explorer URL.
 * @throws A `TypeError` when the explorer URL is not HTTP(S).
 * @example
 * const url = buildBlockExplorerUrl("https://etherscan.io", "address", "0x1234");
 */
export function buildBlockExplorerUrl(
  explorerUrl: string,
  resource: BlockExplorerResource,
  identifier: string,
): string {
  const base = new URL(explorerUrl);
  if (base.protocol !== "https:" && base.protocol !== "http:") {
    throw new TypeError("Explorer URL must use http or https");
  }
  const prefix = base.pathname.replace(/\/$/, "");
  base.pathname = `${prefix}/${resource}/${encodeURIComponent(identifier)}`;
  return base.toString();
}
