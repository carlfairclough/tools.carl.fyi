"use client";

import { useState } from "react";
import { dateFromPrefixedPath, formatDateRange } from "../../../../packages/format/src/index";
import { fromThrowable } from "../../../../packages/runtime/src/index";
import { CopyButton, FormatToolCompletion } from "../../shared";

type Outcome<T> = { ok: true; value: T } | { ok: false; error: string };

const json = JSON.stringify;

function buildSnippet({
  start,
  end,
  locale,
  presentLabel,
  month,
  range,
  path,
  pivotYearInput,
  pivotYear,
  pathResult,
}: {
  start: string;
  end: string;
  locale: string;
  presentLabel: string;
  month: string;
  range: Outcome<string>;
  path: string;
  pivotYearInput: string;
  pivotYear: number | undefined;
  pathResult: string | null;
}) {
  const localeLine = locale ? `  locale: ${json(locale)}, // optional\n` : "";
  const pivotLine = pivotYear === undefined ? "" : `,\n  Number(${json(pivotYearInput)}) // optional`;
  return `import { dateFromPrefixedPath, formatDateRange } from "@carl.fyi/format";\n\nconst rangeOptions = {\n${localeLine}  presentLabel: ${json(presentLabel)}, // optional\n  month: ${json(month)}, // optional\n} as const;\nconst range = formatDateRange(\n  ${json(start)},\n  ${end ? json(end) : "null"},\n  rangeOptions, // optional\n);\n// ${range.ok ? `=> ${json(range.value)}` : `throws: ${range.error}`}\n\nconst date = dateFromPrefixedPath(\n  ${json(path)}${pivotLine}\n);\n// => ${json(pathResult)}`;
}

function optionalNumberFromInput(value: string) {
  return value.trim() === "" ? undefined : Number(value);
}

export function DateRangeTool() {
  const [start, setStart] = useState("2024-01-01");
  const [end, setEnd] = useState("2026-08-01");
  const [locale, setLocale] = useState("en-GB");
  const [presentLabel, setPresentLabel] = useState("Present");
  const [month, setMonth] = useState<"short" | "long">("short");
  const [path, setPath] = useState("writing/260826-tools.mdx");
  const [pivotYearInput, setPivotYearInput] = useState("70");
  const pivotYear = optionalNumberFromInput(pivotYearInput);
  const rangeOptions = { ...(locale ? { locale } : {}), presentLabel, month };
  const range = fromThrowable(
    () => formatDateRange(start, end || null, rangeOptions),
    (error) => (error instanceof Error ? error.message : String(error)),
  );
  const prefixed = pivotYear === undefined ? dateFromPrefixedPath(path) : dateFromPrefixedPath(path, pivotYear);
  const pathResult = prefixed?.toISOString() ?? null;
  const source = buildSnippet({
    start,
    end,
    locale,
    presentLabel,
    month,
    range,
    path,
    pivotYearInput,
    pivotYear,
    pathResult,
  });
  return (
    <FormatToolCompletion id="date-range" code={source}>
      <div className="split">
        <label className="field">
          <span>start · UTC date</span>
          <input type="date" value={start} onChange={(event) => setStart(event.target.value)} />
        </label>
        <label className="field">
          <span>end · empty means ongoing</span>
          <input type="date" value={end} onChange={(event) => setEnd(event.target.value)} />
        </label>
      </div>
      <fieldset className="text-option-group">
        <legend>
          <code>DateRangeOptions</code>
        </legend>
        <div className="text-option-grid">
          <label className="field">
            <span>options.locale · empty uses default</span>
            <input value={locale} onChange={(event) => setLocale(event.target.value)} />
          </label>
          <label className="field">
            <span>options.presentLabel</span>
            <input value={presentLabel} onChange={(event) => setPresentLabel(event.target.value)} />
          </label>
          <label className="field">
            <span>options.month</span>
            <select value={month} onChange={(event) => setMonth(event.target.value as typeof month)}>
              <option value="short">Short · Jan</option>
              <option value="long">Long · January</option>
            </select>
          </label>
        </div>
      </fieldset>
      <div className="data-result">
        <span>{range.ok ? "Formatted date range" : "Invalid date range"}</span>
        <output>{range.ok ? range.value : range.error}</output>
        <CopyButton value={range.ok ? range.value : ""} />
      </div>
      <fieldset className="text-option-group">
        <legend>
          <code>dateFromPrefixedPath</code>
        </legend>
        <div className="split">
          <label className="field">
            <span>path · YYMMDD-prefixed segment</span>
            <input value={path} onChange={(event) => setPath(event.target.value)} />
          </label>
          <label className="field">
            <span>pivotYear</span>
            <input
              type="number"
              step="1"
              value={pivotYearInput}
              onChange={(event) => setPivotYearInput(event.target.value)}
            />
          </label>
        </div>
      </fieldset>
      <div className="data-result">
        <span>{pathResult ? "Parsed path date · midnight UTC" : "No valid YYMMDD prefix found"}</span>
        <output>{pathResult ?? "null"}</output>
        <CopyButton value={pathResult ?? ""} />
      </div>
    </FormatToolCompletion>
  );
}
