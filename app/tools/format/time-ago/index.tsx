"use client";

import { useState } from "react";
import { formatTimeAgo } from "../../../../packages/format/src/index";
import { fromThrowable } from "../../../../packages/runtime/src/index";
import { CopyButton, FormatToolCompletion } from "../../shared";

type Outcome<T> = { ok: true; value: T } | { ok: false; error: string };

const json = JSON.stringify;

function buildSnippet({
  valueInput,
  nowInput,
  locale,
  numeric,
  result,
}: {
  valueInput: string;
  nowInput: string;
  locale: string;
  numeric: string;
  result: Outcome<string>;
}) {
  const localeLine = locale ? `  locale: ${json(locale)}, // optional\n` : "";
  return `import { formatTimeAgo } from "@carl.fyi/format";\n\nconst value = new Date(${json(valueInput ? `${valueInput}:00.000Z` : "invalid")});\nconst options = {\n  now: new Date(${json(nowInput ? `${nowInput}:00.000Z` : "invalid")}), // optional\n${localeLine}  numeric: ${json(numeric)}, // optional\n} as const;\nconst relative = formatTimeAgo(\n  value,\n  options, // optional\n);\n// ${result.ok ? `=> ${json(result.value)}` : `throws: ${result.error}`}`;
}

function utcDateFromControl(value: string) {
  return new Date(value ? `${value}:00.000Z` : Number.NaN);
}

export function TimeAgoTool() {
  const [valueInput, setValueInput] = useState("2026-08-25T12:00");
  const [nowInput, setNowInput] = useState("2026-08-26T12:00");
  const [locale, setLocale] = useState("en");
  const [numeric, setNumeric] = useState<Intl.RelativeTimeFormatNumeric>("auto");
  const value = utcDateFromControl(valueInput);
  const now = utcDateFromControl(nowInput);
  const options = { now, ...(locale ? { locale } : {}), numeric };
  const result = fromThrowable(
    () => formatTimeAgo(value, options),
    (error) => (error instanceof Error ? error.message : String(error)),
  );
  const source = buildSnippet({ valueInput, nowInput, locale, numeric, result });
  return (
    <FormatToolCompletion id="time-ago" code={source}>
      <div className="split">
        <label className="field">
          <span>value · UTC date and time</span>
          <input type="datetime-local" value={valueInput} onChange={(event) => setValueInput(event.target.value)} />
        </label>
        <label className="field">
          <span>options.now · UTC reference clock</span>
          <input type="datetime-local" value={nowInput} onChange={(event) => setNowInput(event.target.value)} />
        </label>
      </div>
      <fieldset className="text-option-group">
        <legend>
          <code>TimeAgoOptions</code>
        </legend>
        <div className="split">
          <label className="field">
            <span>options.locale · empty uses runtime</span>
            <input value={locale} onChange={(event) => setLocale(event.target.value)} />
          </label>
          <label className="field">
            <span>options.numeric</span>
            <select value={numeric} onChange={(event) => setNumeric(event.target.value as typeof numeric)}>
              <option value="auto">Auto · yesterday</option>
              <option value="always">Always · 1 day ago</option>
            </select>
          </label>
        </div>
      </fieldset>
      <div className="data-result">
        <span>{result.ok ? "Relative time · deterministic UTC preview" : "Invalid date or options"}</span>
        <output>{result.ok ? result.value : result.error}</output>
        <CopyButton value={result.ok ? result.value : ""} />
      </div>
    </FormatToolCompletion>
  );
}
