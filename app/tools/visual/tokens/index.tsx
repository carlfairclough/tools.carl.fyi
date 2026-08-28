"use client";

import { useState } from "react";
import { fromThrowable } from "../../../../packages/runtime/src/index";
import { compileTokens, type TokenTree } from "../../../../packages/visual/src/index";
import { useToolUsage } from "../../../tool-usage";
import { CopyButton } from "../../shared";

type Outcome<T> = { ok: true; value: T } | { ok: false; error: string };

const json = JSON.stringify;

function buildSnippet(input: string, options: object, result: Outcome<{ flat: unknown[] }>) {
  return `import { compileTokens, type TokenTree } from "@carl.fyi/visual";\n\nconst tree = JSON.parse(${json(input)}) as TokenTree;\nconst output = compileTokens(tree, ${json(options)}); // options optional\n// ${result.ok ? `=> ${result.value.flat.length} compiled tokens` : `throws ${json(result.error)}`}`;
}

export function TokensTool() {
  const [input, setInput] = useState(() =>
    JSON.stringify(
      {
        color: { blue: { 500: { value: "#3366ff", type: "color" } } },
        semantic: { action: { value: "{color.blue.500}", type: "color" } },
        spacing: { medium: { value: "16px", type: "dimension" } },
      },
      null,
      2,
    ),
  );
  const [prefix, setPrefix] = useState("carl");
  const [selector, setSelector] = useState(":root");
  const options = { prefix, selector };
  const result = fromThrowable(
    () => compileTokens(JSON.parse(input) as TokenTree, options),
    (error) => (error instanceof Error ? error.message : String(error)),
  );
  useToolUsage(buildSnippet(input, options, result));
  return (
    <div className="tool-form">
      <div className="match-columns">
        <label className="field">
          <span>tree · token JSON</span>
          <textarea value={input} onChange={(event) => setInput(event.target.value)} rows={13} spellCheck={false} />
        </label>
        <div className="field">
          <span>CSS variables</span>
          <pre className={result.ok ? "text-result" : "text-result error-result"}>
            {result.ok ? result.value.css : result.error}
          </pre>
        </div>
      </div>
      <div className="split">
        <label className="field">
          <span>options.prefix</span>
          <input value={prefix} onChange={(event) => setPrefix(event.target.value)} />
        </label>
        <label className="field">
          <span>options.selector</span>
          <input value={selector} onChange={(event) => setSelector(event.target.value)} />
        </label>
      </div>
      <div className="action-row">
        <span className="fine-print">
          {result.ok ? result.value.flat.length + " compiled tokens" : "Invalid token input"}
        </span>
        <CopyButton value={result.ok ? result.value.css : ""} label="Copy CSS" />
      </div>
    </div>
  );
}
