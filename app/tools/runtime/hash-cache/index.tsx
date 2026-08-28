"use client";

import { useEffect, useState } from "react";
import { sha256Hex } from "../../../../packages/runtime/src/index";
import { useToolUsage } from "../../../tool-usage";
import { CopyButton } from "../../shared";

const json = JSON.stringify;

function buildSnippet(input: string, hash: string) {
  return `import { sha256Hex } from "@carl.fyi/runtime";\n\nconst key = await sha256Hex(${json(input)});\n// => ${json(hash || "calculating")}`;
}

export function HashTool() {
  const [input, setInput] = useState("Useful things for making things.");
  const [hash, setHash] = useState("");
  useEffect(() => {
    let current = true;
    sha256Hex(input).then((value) => {
      if (current) setHash(value);
    });
    return () => {
      current = false;
    };
  }, [input]);
  useToolUsage(buildSnippet(input, hash));
  return (
    <div className="tool-form">
      <label className="field">
        <span>Content</span>
        <textarea value={input} onChange={(event) => setInput(event.target.value)} rows={5} />
      </label>
      <div className="data-result hash-result">
        <span>SHA-256 cache key</span>
        <output>{hash || "Calculating…"}</output>
        <CopyButton value={hash} />
      </div>
    </div>
  );
}
