"use client";

import { useState } from "react";
import { isUuid, normalizeUuid } from "../../../../packages/web/src/index";
import { useToolUsage } from "../../../tool-usage";

const json = JSON.stringify;

function buildSnippet(value: string, options: object, normalized: string) {
  return `import { isUuid, normalizeUuid } from "@carl.fyi/web";\n\nconst value = ${json(value.trim())};\nconst options = ${json(options)};\nconst valid = isUuid(value, options); // options optional\nconst normalized = valid ? normalizeUuid(value, options) : null; // options optional\n// => ${json(normalized || null)}`;
}

export function UuidTool() {
  const [value, setValue] = useState("550e8400-e29b-41d4-a716-446655440000");
  const [version, setVersion] = useState("4");
  const [requireRfcVariant, setRequireRfcVariant] = useState(true);
  const options = {
    ...(version ? { version: Number(version) as 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 } : {}),
    requireRfcVariant,
  };
  const valid = isUuid(value.trim(), options);
  const normalized = valid ? normalizeUuid(value.trim(), options) : "";
  useToolUsage(buildSnippet(value, options, normalized));
  return (
    <div className="tool-form">
      <div className="split wide-left">
        <label className="field">
          <span>value</span>
          <input value={value} onChange={(event) => setValue(event.target.value)} spellCheck={false} />
        </label>
        <label className="field">
          <span>options.version</span>
          <select value={version} onChange={(event) => setVersion(event.target.value)}>
            <option value="">Any</option>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
        <label className="check-field">
          <input
            type="checkbox"
            checked={requireRfcVariant}
            onChange={(event) => setRequireRfcVariant(event.target.checked)}
          />
          <span>options.requireRfcVariant</span>
        </label>
      </div>
      <div className="result-row">
        <output>{normalized || value.toLowerCase()}</output>
        <span className={"status " + (valid ? "valid" : "invalid")}>{valid ? "Valid UUID" : "Invalid UUID"}</span>
      </div>
    </div>
  );
}
