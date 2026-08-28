"use client";

import { useState } from "react";
import { unixSecondsToDate } from "../../../../packages/format/src/index";
import { fromThrowable } from "../../../../packages/runtime/src/index";
import { CopyButton, FormatToolCompletion } from "../../shared";

type Outcome<T> = { ok: true; value: T } | { ok: false; error: string };

const json = JSON.stringify;

function buildSnippet(value: string, result: Outcome<string>) {
  return `import { unixSecondsToDate } from "@carl.fyi/format";\n\nconst input = ${json(value.trim())};\nif (!input) throw new TypeError("seconds must not be empty");\nconst seconds = BigInt(input);\nconst date = unixSecondsToDate(seconds);\n// ${result.ok ? `=> ${json(result.value)}` : `throws: ${result.error}`}`;
}

export function TimestampTool() {
  const [value, setValue] = useState("1787745600");
  const result = fromThrowable(
    () => {
      if (!value.trim()) throw new TypeError("seconds must not be empty");
      return unixSecondsToDate(BigInt(value.trim())).toISOString();
    },
    (error) => (error instanceof Error ? error.message : String(error)),
  );
  const source = buildSnippet(value, result);
  return (
    <FormatToolCompletion id="timestamp" code={source}>
      <label className="field">
        <span>seconds · integer Unix timestamp</span>
        <input
          inputMode="numeric"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          spellCheck={false}
        />
      </label>
      <div className="data-result">
        <span>{result.ok ? "ISO date · UTC" : "Invalid Unix timestamp"}</span>
        <output>{result.ok ? result.value : result.error}</output>
        <CopyButton value={result.ok ? result.value : ""} />
      </div>
    </FormatToolCompletion>
  );
}
