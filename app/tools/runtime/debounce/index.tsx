"use client";

import { useEffect, useMemo, useState } from "react";
import { debounce } from "../../../../packages/runtime/src/index";
import { useToolUsage } from "../../../tool-usage";

const json = JSON.stringify;

function buildSnippet(waitMs: number, input: string) {
  return `import { debounce } from "@carl.fyi/runtime";\n\nconst update = debounce((value: string) => console.log(value), ${waitMs});\nupdate(${json(input)});\n// Call update.cancel() during cleanup, or update.flush() to run now.`;
}

export function DebounceTool() {
  const [input, setInput] = useState("Type quickly here");
  const [output, setOutput] = useState(input);
  const [waitMs, setWaitMs] = useState(600);
  const delayed = useMemo(() => debounce((value: string) => setOutput(value), waitMs), [waitMs]);
  useEffect(() => () => delayed.cancel(), [delayed]);
  useToolUsage(buildSnippet(waitMs, input));
  function change(value: string) {
    setInput(value);
    delayed(value);
  }
  return (
    <div className="tool-form">
      <div className="split">
        <label className="field">
          <span>Input</span>
          <textarea value={input} onChange={(event) => change(event.target.value)} rows={4} />
        </label>
        <label className="field">
          <span>Delay · {waitMs}ms</span>
          <input
            type="range"
            min="100"
            max="2000"
            step="100"
            value={waitMs}
            onChange={(event) => setWaitMs(Number(event.target.value))}
          />
        </label>
      </div>
      <div className="data-result">
        <span>Debounced value {delayed.pending() ? "· waiting" : ""}</span>
        <output>{output || "—"}</output>
        <button type="button" onClick={() => delayed.flush()} disabled={!delayed.pending()}>
          Flush now
        </button>
      </div>
    </div>
  );
}
