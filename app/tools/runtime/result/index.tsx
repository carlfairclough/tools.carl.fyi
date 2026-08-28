"use client";

import { useState } from "react";
import { fromThrowable } from "../../../../packages/runtime/src/index";
import { useToolUsage } from "../../../tool-usage";
import { CopyButton } from "../../shared";

const json = JSON.stringify;

function buildSnippet(input: string, result: unknown) {
  return `import { fromThrowable } from "@carl.fyi/runtime";\n\nconst result = fromThrowable(\n  () => JSON.parse(${json(input)}),\n  (error) => error instanceof Error ? error.message : String(error), // optional\n);\n// => ${json(result)}`;
}

export function ResultTool() {
  const [input, setInput] = useState('{"name":"carl.fyi","ok":true}');
  const result = fromThrowable(
    () => JSON.parse(input) as unknown,
    (error) => (error instanceof Error ? error.message : String(error)),
  );
  const serialised = JSON.stringify(result, null, 2);
  useToolUsage(buildSnippet(input, result));
  return (
    <div className="tool-form">
      <div className="match-columns">
        <label className="field">
          <span>Operation input · JSON.parse</span>
          <textarea value={input} onChange={(event) => setInput(event.target.value)} rows={9} />
        </label>
        <div className="field">
          <span>Serialisable Result</span>
          <pre className={`text-result ${result.ok ? "" : "error-result"}`}>{serialised}</pre>
        </div>
      </div>
      <div className="action-row">
        <span className={`status ${result.ok ? "valid" : "invalid"}`}>{result.ok ? "ok" : "error"}</span>
        <CopyButton value={serialised} />
      </div>
    </div>
  );
}
