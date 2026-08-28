"use client";

import { useState } from "react";
import { inspectBase64 } from "../../../../packages/data/src/index";
import { formatBytes } from "../../../../packages/format/src/index";
import { fromThrowable } from "../../../../packages/runtime/src/index";
import { CopyButton, DataToolCompletion } from "../../shared";

type Outcome<T> = { ok: true; value: T } | { ok: false; error: string };

const json = JSON.stringify;

function buildSnippet(
  value: string,
  result: Outcome<{ byteLength: number; mediaType: string | null; urlSafe: boolean }>,
) {
  return result.ok
    ? `import { inspectBase64 } from "@carl.fyi/data";\n\nconst info = inspectBase64(${json(value)});\n\ninfo.byteLength; // ${result.value.byteLength} bytes\ninfo.mediaType;  // ${json(result.value.mediaType)}\ninfo.urlSafe;    // ${result.value.urlSafe}`
    : `import { inspectBase64 } from "@carl.fyi/data";\n\ninspectBase64(${json(value)});\n// throws TypeError: ${result.error}`;
}

export function Base64Tool() {
  const [value, setValue] = useState("data:text/plain;base64,SGVsbG8sIHRvb2xzLmNhcmwuZnlh");
  const result = fromThrowable(
    () => inspectBase64(value),
    (error) => (error instanceof Error ? error.message : String(error)),
  );
  const snippet = buildSnippet(value, result);
  return (
    <DataToolCompletion id="base64" code={snippet}>
      <label className="field">
        <span>input · Base64 or data URL</span>
        <textarea value={value} onChange={(event) => setValue(event.target.value)} rows={5} spellCheck={false} />
      </label>
      <div className="data-result">
        <span>
          {result.ok
            ? (result.value.mediaType ?? "Plain Base64") + (result.value.urlSafe ? " · URL-safe" : "")
            : "Invalid Base64"}
        </span>
        <output>{result.ok ? formatBytes(result.value.byteLength) : result.error}</output>
        <CopyButton value={result.ok ? JSON.stringify(result.value) : ""} />
      </div>
    </DataToolCompletion>
  );
}
