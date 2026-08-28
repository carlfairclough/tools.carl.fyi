<!-- Generated from package.json and src TSDoc by scripts/generate-tool-documentation.mjs. Do not edit by hand. -->

# @carl.fyi/web3

Validate Ethereum addresses and turn IPFS content into dependable explorer and gateway links.

[Interactive documentation](https://tools.carl.fyi/packages/web3)

## Install

```sh
npm install @carl.fyi/web3
```

## Quick start

```ts
import { ethereumAddress, buildBlockExplorerUrl } from "@carl.fyi/web3";

const display = ethereumAddress("0x1234567890abcdef1234567890ABCDEF12345678", {
  leadingChars: 6,
  trailingChars: 4,
});

const url = buildBlockExplorerUrl("https://etherscan.io", "address", "0x1234");
```

## Entry points

| Import                    | Purpose                |
| ------------------------- | ---------------------- |
| `@carl.fyi/web3`          | All public exports     |
| `@carl.fyi/web3/ethereum` | Focused subpath import |
| `@carl.fyi/web3/ipfs`     | Focused subpath import |

All entry points are ESM, side-effect-free, and include TypeScript declarations.

## Public API

This is the complete export inventory. The detailed reference below mirrors the APIs demonstrated on the documentation website; its signatures, descriptions, defaults, errors, and examples are compiled from the package source.

| Export                           | Kind      | Import from               | Description                                                    |
| -------------------------------- | --------- | ------------------------- | -------------------------------------------------------------- |
| `BlockExplorerResource`          | type      | `@carl.fyi/web3/ethereum` | Public type exported by this package.                          |
| `buildBlockExplorerUrl`          | function  | `@carl.fyi/web3/ethereum` | Build an HTTP(S) block-explorer URL for a resource identifier. |
| `ethereumAddress`                | function  | `@carl.fyi/web3/ethereum` | Validate and truncate an Ethereum address for compact display. |
| `EthereumAddressOptions`         | interface | `@carl.fyi/web3/ethereum` | Public interface exported by this package.                     |
| `ethereumAddressStorageKey`      | function  | `@carl.fyi/web3/ethereum` | Public function exported by this package.                      |
| `isEthereumAddress`              | function  | `@carl.fyi/web3/ethereum` | Public function exported by this package.                      |
| `truncateEthereumAddress`        | function  | `@carl.fyi/web3/ethereum` | Public function exported by this package.                      |
| `TruncateEthereumAddressOptions` | type      | `@carl.fyi/web3/ethereum` | Public type exported by this package.                          |
| `truncateIdentifier`             | function  | `@carl.fyi/web3/ethereum` | Public function exported by this package.                      |
| `TruncateIdentifierOptions`      | interface | `@carl.fyi/web3/ethereum` | Public interface exported by this package.                     |
| `IpfsLocation`                   | interface | `@carl.fyi/web3/ipfs`     | Public interface exported by this package.                     |
| `ipfsToGatewayUrl`               | function  | `@carl.fyi/web3/ipfs`     | Convert a validated IPFS URI or CID into an HTTP gateway URL.  |
| `parseIpfsUri`                   | function  | `@carl.fyi/web3/ipfs`     | Public function exported by this package.                      |

# API reference

## `@carl.fyi/web3/ethereum`

### `ethereumAddress`

```ts
ethereumAddress(address: string, options?: EthereumAddressOptions): string
```

Validate and truncate an Ethereum address for compact display.

Validation requires `0x` followed by exactly 40 hexadecimal characters. The original casing is preserved in the display value.

| Parameter                          | Type                     | Description                                                      |
| ---------------------------------- | ------------------------ | ---------------------------------------------------------------- |
| `address`                          | `string`                 | Ethereum address to validate and display.                        |
| `options (optional)`               | `EthereumAddressOptions` | Counts of leading and trailing characters plus separator text.   |
| `options.leadingChars (optional)`  | `number`                 | Number of leading address characters to preserve. Default: `6`.  |
| `options.trailingChars (optional)` | `number`                 | Number of trailing address characters to preserve. Default: `4`. |
| `options.break (optional)`         | `string`                 | Separator inserted between preserved sections. Default: `"…"`.   |

**Returns:** The original address when already short enough, otherwise its compact representation.

**Throws**

- A `TypeError` for an invalid address or `RangeError` for invalid character counts.

**Example**

```ts
import { ethereumAddress } from "@carl.fyi/web3";

const display = ethereumAddress("0x1234567890abcdef1234567890ABCDEF12345678", {
  leadingChars: 6,
  trailingChars: 4,
});
```

### `buildBlockExplorerUrl`

```ts
buildBlockExplorerUrl(explorerUrl: string, resource: BlockExplorerResource, identifier: string): string
```

Build an HTTP(S) block-explorer URL for a resource identifier.

Existing explorer path prefixes are preserved and the identifier is percent-encoded as one path segment.

| Parameter     | Type                    | Description                                            |
| ------------- | ----------------------- | ------------------------------------------------------ |
| `explorerUrl` | `string`                | HTTP(S) base URL for the explorer.                     |
| `resource`    | `BlockExplorerResource` | Explorer resource kind.                                |
| `identifier`  | `string`                | Address, transaction hash, token, or block identifier. |

**Returns:** A serialised explorer URL.

**Throws**

- A `TypeError` when the explorer URL is not HTTP(S).

**Example**

```ts
import { buildBlockExplorerUrl } from "@carl.fyi/web3";

const url = buildBlockExplorerUrl("https://etherscan.io", "address", "0x1234");
```

## `@carl.fyi/web3/ipfs`

### `ipfsToGatewayUrl`

```ts
ipfsToGatewayUrl(input: string, options?: { gateway?: string; mode?: "path" | "subdomain"; }): string
```

Convert a validated IPFS URI or CID into an HTTP gateway URL.

Paths, query strings, and fragments are preserved. Subdomain mode lowercases the CID for a DNS-safe hostname.

| Parameter                    | Type                                                                                                                                                                                                                  | Description                                                                   |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `input`                      | `string`                                                                                                                                                                                                              | `ipfs://` URI or bare CID, optionally followed by a path, query, or fragment. |
| `options (optional)`         | ``{     /** HTTP(S) gateway base URL. @defaultValue `"https://ipfs.io"` */     gateway?: string;     /** Place the CID in the URL path or hostname. @defaultValue `"path"` */     mode?: "path" \| "subdomain";   }`` | Gateway base URL and path-versus-subdomain mode.                              |
| `options.gateway (optional)` | `string`                                                                                                                                                                                                              | HTTP(S) gateway base URL. Default: `"https://ipfs.io"`.                       |
| `options.mode (optional)`    | `"path" \| "subdomain"`                                                                                                                                                                                               | Place the CID in the URL path or hostname. Default: `"path"`.                 |

**Returns:** A serialised HTTP(S) gateway URL.

**Throws**

- A `TypeError` for an invalid CID, URI, or non-HTTP gateway.

**Example**

```ts
import { ipfsToGatewayUrl } from "@carl.fyi/web3";

const url = ipfsToGatewayUrl("ipfs://QmYwAPJzv5CZsnAzt8auVZRnGiRAzrQ1hW8mD9a1B3vL4B/image.png", {
  gateway: "https://ipfs.io",
  mode: "path",
});
```

## License

[MIT](./LICENSE)
