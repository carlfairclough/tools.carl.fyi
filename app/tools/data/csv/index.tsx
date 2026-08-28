"use client";

import { useState } from "react";
import { toCsv, type CsvValue } from "../../../../packages/data/src/index";
import { fromThrowable } from "../../../../packages/runtime/src/index";
import { CopyButton, DataToolCompletion } from "../../shared";

type Outcome<T> = { ok: true; value: T } | { ok: false; error: string };

const json = JSON.stringify;

function buildSnippet({
  input,
  columns,
  delimiter,
  includeHeader,
  newline,
  result,
}: {
  input: string;
  columns: string[];
  delimiter: string;
  includeHeader: boolean;
  newline: string;
  result: Outcome<{ csv: string }>;
}) {
  const columnLine = columns.length ? `\n  columns: ${json(columns)}, // optional` : "";
  return `import { toCsv } from "@carl.fyi/data";\n\ntype Cell = string | number | boolean | null;\nconst input = ${json(input)};\nconst parsed: unknown = JSON.parse(input);\nif (!Array.isArray(parsed)) throw new TypeError("Input must be a JSON array");\nconst rows = parsed.map((row: unknown) => {\n  if (row === null || Array.isArray(row) || typeof row !== "object") {\n    throw new TypeError("Every row must be a JSON object");\n  }\n  if (Object.values(row).some(\n    (value) => value !== null && !["string", "number", "boolean"].includes(typeof value),\n  )) {\n    throw new TypeError("Cell values must be strings, numbers, booleans, or null");\n  }\n  return row as Record<string, Cell>;\n});\nconst options = {${columnLine}\n  delimiter: ${json(delimiter)}, // optional\n  includeHeader: ${includeHeader}, // optional\n  newline: ${json(newline)}, // optional\n} as const;\n\nconst csv = toCsv(\n  rows,\n  options, // optional\n);\n// ${result.ok ? `=> ${json(result.value.csv)}` : `throws: ${result.error}`}`;
}

export function CsvTool() {
  const [input, setInput] = useState(() =>
    JSON.stringify(
      [
        { name: "Carl", role: "Designer", note: "Tools, properly made" },
        { name: "Ada", role: "Engineer", note: "One\nline at a time" },
      ],
      null,
      2,
    ),
  );
  const [columnsInput, setColumnsInput] = useState("name, role, note");
  const [delimiter, setDelimiter] = useState(",");
  const [includeHeader, setIncludeHeader] = useState(true);
  const [newline, setNewline] = useState<"\n" | "\r\n">("\n");
  const columns = columnsInput
    .split(",")
    .map((column) => column.trim())
    .filter(Boolean);
  const options = { ...(columns.length ? { columns } : {}), delimiter, includeHeader, newline };
  const result = fromThrowable(
    () => {
      const parsed: unknown = JSON.parse(input);
      if (!Array.isArray(parsed)) throw new TypeError("Input must be a JSON array");
      if (parsed.some((row) => row === null || Array.isArray(row) || typeof row !== "object"))
        throw new TypeError("Every row must be a JSON object");
      if (
        parsed.some((row) =>
          Object.values(row as Record<string, unknown>).some(
            (value) => value !== null && !["string", "number", "boolean"].includes(typeof value),
          ),
        )
      )
        throw new TypeError("Cell values must be strings, numbers, booleans, or null");
      const rows = parsed as Record<string, CsvValue>[];
      return { rows, csv: toCsv(rows, options) };
    },
    (error) => (error instanceof Error ? error.message : String(error)),
  );
  const usage = buildSnippet({ input, columns, delimiter, includeHeader, newline, result });
  return (
    <DataToolCompletion id="csv" code={usage}>
      <label className="field">
        <span>rows · JSON records</span>
        <textarea value={input} onChange={(event) => setInput(event.target.value)} rows={12} spellCheck={false} />
      </label>
      <fieldset className="text-option-group">
        <legend>
          <code>CsvOptions</code>
        </legend>
        <div className="text-option-grid">
          <label className="field">
            <span>options.columns · comma-separated</span>
            <input
              value={columnsInput}
              onChange={(event) => setColumnsInput(event.target.value)}
              placeholder="Infer from first row"
            />
          </label>
          <label className="field">
            <span>options.delimiter</span>
            <input value={delimiter} onChange={(event) => setDelimiter(event.target.value)} spellCheck={false} />
          </label>
          <label className="field">
            <span>options.newline</span>
            <select value={newline} onChange={(event) => setNewline(event.target.value as typeof newline)}>
              <option value="\n">LF · \\n</option>
              <option value="\r\n">CRLF · \\r\\n</option>
            </select>
          </label>
          <label className="check-field text-option-check">
            <input
              type="checkbox"
              checked={includeHeader}
              onChange={(event) => setIncludeHeader(event.target.checked)}
            />
            <span>options.includeHeader</span>
          </label>
        </div>
      </fieldset>
      <div className="field">
        <span>{result.ok ? `CSV · ${result.value.rows.length} rows` : "Invalid CSV input"}</span>
        <pre className={result.ok ? "text-result" : "text-result error-result"}>
          {result.ok ? result.value.csv || "Empty CSV" : result.error}
        </pre>
      </div>
      <div className="action-row">
        <span className="fine-print">Cells containing delimiters, quotes, or line breaks are escaped.</span>
        <CopyButton value={result.ok ? result.value.csv : ""} label="Copy CSV" />
      </div>
    </DataToolCompletion>
  );
}
