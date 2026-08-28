"use client";

import { useState } from "react";
import { fromThrowable } from "../../../../packages/runtime/src/index";
import { ipfsToGatewayUrl } from "../../../../packages/web3/src/index";
import { useToolUsage } from "../../../tool-usage";
import { CopyButton } from "../../shared";

type Outcome<T> = { ok: true; value: T } | { ok: false; error: string };

const json = JSON.stringify;

function buildSnippet(value: string, gateway: string, mode: string, result: Outcome<string>) {
  return `import { ipfsToGatewayUrl } from "@carl.fyi/web3";\n\nconst url = ipfsToGatewayUrl(${json(value)}, { gateway: ${json(gateway)}, mode: ${json(mode)} }); // options optional\n// ${result.ok ? `=> ${json(result.value)}` : `throws ${json(result.error)}`}`;
}

export function IpfsTool() {
  const [value, setValue] = useState("ipfs://QmYwAPJzv5CZsnAzt8auVZRnGiRAzrQ1hW8mD9a1B3vL4B/image.png?raw=1");
  const [gateway, setGateway] = useState("https://ipfs.io");
  const [mode, setMode] = useState<"path" | "subdomain">("path");
  const result = fromThrowable(
    () => ipfsToGatewayUrl(value, { gateway, mode }),
    (error) => (error instanceof Error ? error.message : String(error)),
  );
  useToolUsage(buildSnippet(value, gateway, mode, result));
  return (
    <div className="tool-form">
      <label className="field">
        <span>IPFS URI or CID</span>
        <textarea value={value} onChange={(event) => setValue(event.target.value)} rows={3} spellCheck={false} />
      </label>
      <div className="split">
        <label className="field">
          <span>Gateway</span>
          <input value={gateway} onChange={(event) => setGateway(event.target.value)} />
        </label>
        <label className="field">
          <span>Mode</span>
          <select value={mode} onChange={(event) => setMode(event.target.value as typeof mode)}>
            <option value="path">Path</option>
            <option value="subdomain">Subdomain</option>
          </select>
        </label>
      </div>
      <div className="data-result">
        <span>{result.ok ? "Gateway URL" : "Invalid IPFS input"}</span>
        <output>{result.ok ? result.value : result.error}</output>
        <CopyButton value={result.ok ? result.value : ""} />
      </div>
    </div>
  );
}
