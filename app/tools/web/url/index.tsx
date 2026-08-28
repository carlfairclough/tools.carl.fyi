"use client";

import { useState } from "react";
import { fromThrowable } from "../../../../packages/runtime/src/index";
import { companyFromUrl, normalizeHttpUrl } from "../../../../packages/web/src/index";
import { useToolUsage } from "../../../tool-usage";
import { CopyButton } from "../../shared";

type Outcome<T> = { ok: true; value: T } | { ok: false; error: string };

const json = JSON.stringify;

function buildSnippet(input: string, options: object, result: Outcome<string>, company: string | null) {
  return `import { companyFromUrl, normalizeHttpUrl } from "@carl.fyi/web";\n\nconst url = normalizeHttpUrl(${json(input)}, ${json(options)}); // options optional\n// ${result.ok ? `=> ${json(result.value)}` : `throws ${json(result.error)}`}\nconst company = companyFromUrl(url);\n// => ${json(company)}`;
}

export function UrlTool() {
  const [input, setInput] = useState("jobs.acme-studio.co.uk/openings#product-designer");
  const [defaultProtocol, setDefaultProtocol] = useState<"http:" | "https:">("https:");
  const [stripHash, setStripHash] = useState(true);
  const options = { defaultProtocol, stripHash };
  const result = fromThrowable(
    () => normalizeHttpUrl(input, options),
    (error) => (error instanceof Error ? error.message : String(error)),
  );
  const company = result.ok ? companyFromUrl(result.value) : null;
  useToolUsage(buildSnippet(input, options, result, company));
  return (
    <div className="tool-form">
      <label className="field">
        <span>URL</span>
        <textarea value={input} onChange={(event) => setInput(event.target.value)} rows={3} />
      </label>
      <div className="split">
        <label className="field">
          <span>options.defaultProtocol</span>
          <select
            value={defaultProtocol}
            onChange={(event) => setDefaultProtocol(event.target.value as typeof defaultProtocol)}
          >
            <option value="https:">HTTPS</option>
            <option value="http:">HTTP</option>
          </select>
        </label>
        <label className="check-field">
          <input type="checkbox" checked={stripHash} onChange={(event) => setStripHash(event.target.checked)} />
          <span>options.stripHash</span>
        </label>
      </div>
      <div className="data-result">
        <span>{result.ok ? "Host label · " + company : "Invalid URL"}</span>
        <output>{result.ok ? result.value : result.error}</output>
        <CopyButton value={result.ok ? result.value : ""} />
      </div>
    </div>
  );
}
