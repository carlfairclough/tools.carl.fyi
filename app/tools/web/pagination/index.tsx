"use client";

import { useState } from "react";
import { fromThrowable } from "../../../../packages/runtime/src/index";
import { parsePagination } from "../../../../packages/web/src/index";
import { useToolUsage } from "../../../tool-usage";
import { CopyButton } from "../../shared";

type Outcome<T> = { ok: true; value: T } | { ok: false; error: string };

const json = JSON.stringify;

function buildSnippet(page: string, limit: string, options: object, result: Outcome<object>) {
  return `import { parsePagination } from "@carl.fyi/web";\n\nconst pagination = parsePagination(${json(page)}, ${json(limit)}, ${json(options)}); // options optional\n// ${result.ok ? `=> ${json(result.value)}` : `throws ${json(result.error)}`}`;
}

export function PaginationTool() {
  const [page, setPage] = useState("3");
  const [limit, setLimit] = useState("25");
  const [defaultPage, setDefaultPage] = useState(1);
  const [defaultLimit, setDefaultLimit] = useState(20);
  const [maxLimit, setMaxLimit] = useState(100);
  const options = { defaultPage, defaultLimit, maxLimit };
  const parsed = fromThrowable(
    () => parsePagination(page, limit, options),
    (error) => (error instanceof Error ? error.message : String(error)),
  );
  const serialised = parsed.ok ? JSON.stringify(parsed.value, null, 2) : "";
  useToolUsage(buildSnippet(page, limit, options, parsed));
  return (
    <div className="tool-form">
      <div className="split">
        <label className="field">
          <span>page</span>
          <input inputMode="numeric" value={page} onChange={(event) => setPage(event.target.value)} />
        </label>
        <label className="field">
          <span>limit</span>
          <input inputMode="numeric" value={limit} onChange={(event) => setLimit(event.target.value)} />
        </label>
      </div>
      <fieldset className="text-option-group">
        <legend>
          <code>Pagination options</code>
        </legend>
        <div className="text-option-grid">
          <label className="field">
            <span>options.defaultPage</span>
            <input
              type="number"
              min="1"
              value={defaultPage}
              onChange={(event) => setDefaultPage(Number(event.target.value))}
            />
          </label>
          <label className="field">
            <span>options.defaultLimit</span>
            <input
              type="number"
              min="1"
              value={defaultLimit}
              onChange={(event) => setDefaultLimit(Number(event.target.value))}
            />
          </label>
          <label className="field">
            <span>options.maxLimit</span>
            <input
              type="number"
              min="1"
              value={maxLimit}
              onChange={(event) => setMaxLimit(Number(event.target.value))}
            />
          </label>
        </div>
      </fieldset>
      <div className="data-result">
        <span>{parsed.ok ? "Parsed query" : "Invalid pagination options"}</span>
        <output>
          {parsed.ok
            ? `page ${parsed.value.page} · limit ${parsed.value.limit} · offset ${parsed.value.offset}`
            : parsed.error}
        </output>
        <CopyButton value={serialised} />
      </div>
    </div>
  );
}
