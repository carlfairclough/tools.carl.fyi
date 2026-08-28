"use client";

import { useState } from "react";
import { fromThrowable } from "../../../../packages/runtime/src/index";
import { buildBlockExplorerUrl, ethereumAddress, isEthereumAddress } from "../../../../packages/web3/src/index";
import { useToolUsage } from "../../../tool-usage";
import { CopyButton } from "../../shared";

type Outcome<T> = { ok: true; value: T } | { ok: false; error: string };

const json = JSON.stringify;

function buildSnippet({
  value,
  options,
  valid,
  validOptions,
  short,
  explorerUrl,
  resource,
  explorerResult,
}: {
  value: string;
  options: object;
  valid: boolean;
  validOptions: boolean;
  short: string;
  explorerUrl: string;
  resource: string;
  explorerResult: Outcome<string>;
}) {
  const displayResult = valid && validOptions ? `=> ${json(short)}` : valid ? "throws RangeError" : "throws TypeError";
  const explorerOutcome = explorerResult.ok
    ? `=> ${json(explorerResult.value)}`
    : `throws ${json(explorerResult.error)}`;
  return `import { buildBlockExplorerUrl, ethereumAddress } from "@carl.fyi/web3";\n\nconst display = ethereumAddress(${json(value)}, ${json(options)}); // options optional\n// ${displayResult}\n\nconst explorer = buildBlockExplorerUrl(${json(explorerUrl)}, ${json(resource)}, ${json(value)});\n// ${explorerOutcome}`;
}

const exampleAddress = "0x1234567890abcdef1234567890ABCDEF12345678";

export function EthereumTool() {
  const [address, setAddress] = useState(exampleAddress);
  const [leadingCharsInput, setLeadingCharsInput] = useState("6");
  const [trailingCharsInput, setTrailingCharsInput] = useState("4");
  const [addressBreak, setAddressBreak] = useState("…");
  const [explorerUrl, setExplorerUrl] = useState("https://etherscan.io");
  const [resource, setResource] = useState<"address" | "tx" | "token" | "block">("address");
  const value = address.trim();
  const valid = isEthereumAddress(value);
  const parseOptionalCount = (input: string) => (input === "" ? undefined : Number(input));
  const leadingChars = parseOptionalCount(leadingCharsInput);
  const trailingChars = parseOptionalCount(trailingCharsInput);
  const validOptions = [leadingChars, trailingChars].every(
    (count) => count === undefined || (Number.isInteger(count) && count >= 0),
  );
  const options = {
    ...(leadingChars === undefined ? {} : { leadingChars }),
    ...(trailingChars === undefined ? {} : { trailingChars }),
    ...(addressBreak === "" ? {} : { break: addressBreak }),
  };
  const short = valid && validOptions ? ethereumAddress(value, options) : "";
  const explorerResult = fromThrowable(
    () => (valid ? buildBlockExplorerUrl(explorerUrl, resource, value) : ""),
    (error) => (error instanceof Error ? error.message : String(error)),
  );
  const explorer = explorerResult.ok ? explorerResult.value : "";
  const source = buildSnippet({ value, options, valid, validOptions, short, explorerUrl, resource, explorerResult });
  useToolUsage(source);
  const status = !valid ? "Invalid address" : !validOptions ? "Invalid options" : "Valid address";
  return (
    <div className="tool-form">
      <label className="field">
        <span>address / identifier</span>
        <textarea value={address} onChange={(event) => setAddress(event.target.value)} spellCheck={false} rows={3} />
      </label>
      <div className="text-option-grid">
        <label className="field">
          <span>options.leadingChars</span>
          <input
            type="number"
            min="0"
            step="1"
            value={leadingCharsInput}
            onChange={(event) => setLeadingCharsInput(event.target.value)}
          />
        </label>
        <label className="field">
          <span>options.trailingChars</span>
          <input
            type="number"
            min="0"
            step="1"
            value={trailingCharsInput}
            onChange={(event) => setTrailingCharsInput(event.target.value)}
          />
        </label>
        <label className="field">
          <span>options.break</span>
          <input value={addressBreak} onChange={(event) => setAddressBreak(event.target.value)} spellCheck={false} />
        </label>
        <label className="field">
          <span>explorerUrl</span>
          <input value={explorerUrl} onChange={(event) => setExplorerUrl(event.target.value)} />
        </label>
        <label className="field">
          <span>resource</span>
          <select value={resource} onChange={(event) => setResource(event.target.value as typeof resource)}>
            <option value="address">Address</option>
            <option value="tx">Transaction</option>
            <option value="token">Token</option>
            <option value="block">Block</option>
          </select>
        </label>
      </div>
      <div className="result-row">
        <div>
          <span className="result-label">Truncated</span>
          <output>{short || "—"}</output>
        </div>
        <span className={valid && validOptions ? "status valid" : "status invalid"}>{status}</span>
      </div>
      <div className="action-row">
        <a
          className={valid && explorerResult.ok ? "text-link" : "text-link disabled"}
          href={explorer || undefined}
          target="_blank"
          rel="noreferrer"
        >
          Open explorer ↗
        </a>
        <CopyButton value={short} />
      </div>
      {!explorerResult.ok && <p className="error-result">{explorerResult.error}</p>}
    </div>
  );
}
