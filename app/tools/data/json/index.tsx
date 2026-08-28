"use client";

import { useState } from "react";
import { extractJsonFromText, parseJsonFromText } from "../../../../packages/data/src/index";
import { CopyButton, DataToolCompletion } from "../../shared";

const json = JSON.stringify;

function buildSnippet(input: string, extracted: string | null, parsed: unknown) {
  return `import { extractJsonFromText, parseJsonFromText } from "@carl.fyi/data";\n\nconst input = ${json(input)};\nconst extracted = extractJsonFromText(input);\n// => ${json(extracted)}\n\nconst parsed = parseJsonFromText(input);\n// => ${parsed === null ? "null" : json(parsed)}`;
}

export function JsonTool() {
  const [input, setInput] = useState(
    'Here is the result:\n```json\n{"name":"carl.fyi","tools":["json","slugify"],"public":true}\n```',
  );
  const extracted = extractJsonFromText(input);
  const parsed = parseJsonFromText(input);
  const formatted = parsed ? JSON.stringify(parsed, null, 2) : "";
  const source = buildSnippet(input, extracted, parsed);
  return (
    <DataToolCompletion id="json" code={source}>
      <div className="match-columns">
        <label className="field">
          <span>text · messy input</span>
          <textarea value={input} onChange={(event) => setInput(event.target.value)} rows={10} />
        </label>
        <div className="field">
          <span>Parsed JSON</span>
          <pre className={formatted ? "text-result" : "text-result error-result"}>
            {formatted || "No parseable JSON object or array found."}
          </pre>
        </div>
      </div>
      <div className="action-row">
        <span className="fine-print">
          {extracted
            ? `${extracted.length} characters extracted${parsed === null ? " · parsing failed" : ""}`
            : "No complete object or array"}
        </span>
        <CopyButton value={formatted} />
      </div>
    </DataToolCompletion>
  );
}
