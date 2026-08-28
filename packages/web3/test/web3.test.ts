import test from "node:test";
import assert from "node:assert/strict";
import {
  buildBlockExplorerUrl,
  ethereumAddress,
  ethereumAddressStorageKey,
  ipfsToGatewayUrl,
  isEthereumAddress,
  parseIpfsUri,
  truncateEthereumAddress,
  truncateIdentifier,
} from "../src/index.ts";

const CID = "QmYwAPJzv5CZsnAzt8auVZRnGiRAzrQ1hW8mD9a1B3vL4B";

test("IPFS utilities preserve path, query, and fragments", () => {
  assert.deepEqual(parseIpfsUri("ipfs://" + CID + "/image.png?raw=1#view"), {
    cid: CID,
    path: "/image.png",
    query: "?raw=1",
    fragment: "#view",
  });
  assert.equal(
    ipfsToGatewayUrl(CID + "/image.png", { gateway: "https://gateway.example" }),
    "https://gateway.example/ipfs/" + CID + "/image.png",
  );
});

test("Ethereum identifiers validate and produce canonical web links", () => {
  const address = "0x1234567890abcdef1234567890ABCDEF12345678";
  assert.equal(isEthereumAddress(address), true);
  assert.equal(truncateEthereumAddress(address), "0x1234…5678");
  assert.equal(ethereumAddress(address, { leadingChars: 10, trailingChars: 6, break: " / " }), "0x12345678 / 345678");
  assert.equal(truncateEthereumAddress(address, { leadingChars: 0, trailingChars: 4 }), "…5678");
  assert.equal(truncateEthereumAddress(address, { leadingChars: 6, trailingChars: 0 }), "0x1234…");
  assert.equal(ethereumAddressStorageKey(address), address.toLowerCase());
  assert.equal(truncateIdentifier("short", { head: 3, tail: 3 }), "short");
  assert.throws(() => truncateEthereumAddress("0x1234"), /Invalid Ethereum address/);
  assert.equal(
    buildBlockExplorerUrl("https://etherscan.io/", "address", address),
    `https://etherscan.io/address/${address}`,
  );
});
