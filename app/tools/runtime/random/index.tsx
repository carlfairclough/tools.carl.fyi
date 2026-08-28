"use client";

import { useState } from "react";
import { randomCode } from "../../../../packages/runtime/src/index";
import { useToolUsage } from "../../../tool-usage";
import { CopyButton } from "../../shared";

function buildSnippet(length: number, deterministic: boolean) {
  const call = deterministic
    ? `const randomBytes = (size: number) => Uint8Array.from({ length: size }, (_, index) => (index * 31 + 17) % 256);\nconst code = randomCode(${length}, { randomBytes }); // options optional`
    : `const code = randomCode(${length}); // options optional`;
  return `import { randomCode } from "@carl.fyi/runtime";\n\n${call}\n// => a ${length}-character ${deterministic ? "deterministic test" : "cryptographically random"} code`;
}

export function RandomTool() {
  const [length, setLength] = useState(8);
  const [value, setValue] = useState("PRESS-GENERATE");
  const [deterministic, setDeterministic] = useState(false);
  const deterministicBytes = (size: number) => Uint8Array.from({ length: size }, (_, index) => (index * 31 + 17) % 256);
  useToolUsage(buildSnippet(length, deterministic));
  function generate() {
    setValue(randomCode(length, deterministic ? { randomBytes: deterministicBytes } : {}));
  }
  return (
    <div className="tool-form">
      <label className="field">
        <span>length · {length}</span>
        <input
          type="range"
          min="4"
          max="32"
          value={length}
          onChange={(event) => setLength(Number(event.target.value))}
        />
      </label>
      <label className="check-field">
        <input type="checkbox" checked={deterministic} onChange={(event) => setDeterministic(event.target.checked)} />
        <span>options.randomBytes · deterministic test source</span>
      </label>
      <div className="data-result">
        <span>Readable alphabet · no 0/O or 1/I</span>
        <output>{value}</output>
        <button type="button" onClick={generate}>
          Generate
        </button>
      </div>
      <div className="action-row">
        <span className="fine-print">
          {deterministic
            ? "Injected deterministic bytes for repeatable testing"
            : "Cryptographic entropy with unbiased rejection sampling"}
        </span>
        <CopyButton value={value === "PRESS-GENERATE" ? "" : value} />
      </div>
    </div>
  );
}
