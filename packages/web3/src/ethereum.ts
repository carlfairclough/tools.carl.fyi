const ETHEREUM_ADDRESS = /^0x[0-9a-fA-F]{40}$/;

export interface TruncateIdentifierOptions {
  head?: number;
  tail?: number;
  separator?: string;
}

export interface EthereumAddressOptions {
  leadingChars?: number;
  trailingChars?: number;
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
