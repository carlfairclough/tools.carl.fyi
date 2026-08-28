"use client";

import { useState } from "react";
import { formatDuration } from "../../../../packages/format/src/index";
import { fromThrowable } from "../../../../packages/runtime/src/index";
import { CopyButton, FormatToolCompletion } from "../../shared";

type Outcome<T> = { ok: true; value: T } | { ok: false; error: string };

const json = JSON.stringify;

function buildSnippet({
  value,
  style,
  includeMilliseconds,
  showWeeks,
  showYears,
  result,
}: {
  value: string;
  style: string;
  includeMilliseconds: boolean;
  showWeeks: boolean;
  showYears: boolean;
  result: Outcome<string>;
}) {
  return `import { formatDuration } from "@carl.fyi/format";\n\nconst milliseconds = Number(${json(value)});\nconst options = {\n  style: ${json(style)}, // optional\n  includeMilliseconds: ${includeMilliseconds}, // optional\n  showWeeks: ${showWeeks}, // optional\n  showYears: ${showYears}, // optional\n} as const;\nconst formatted = formatDuration(\n  milliseconds,\n  options, // optional\n);\n// ${result.ok ? `=> ${json(result.value)}` : `throws: ${result.error}`}`;
}

function numberFromInput(value: string) {
  return value.trim() === "" ? Number.NaN : Number(value);
}

export function DurationTool() {
  const [value, setValue] = useState("33019506250");
  const [style, setStyle] = useState<"clock" | "short">("clock");
  const [includeMilliseconds, setIncludeMilliseconds] = useState(true);
  const [showWeeks, setShowWeeks] = useState(true);
  const [showYears, setShowYears] = useState(true);
  const options = { style, includeMilliseconds, showWeeks, showYears };
  const result = fromThrowable(
    () => formatDuration(numberFromInput(value), options),
    (error) => (error instanceof Error ? error.message : String(error)),
  );
  const source = buildSnippet({ value, style, includeMilliseconds, showWeeks, showYears, result });
  return (
    <FormatToolCompletion id="duration" code={source}>
      <label className="field">
        <span>milliseconds · elapsed duration</span>
        <input inputMode="decimal" value={value} onChange={(event) => setValue(event.target.value)} />
      </label>
      <fieldset className="text-option-group">
        <legend>
          <code>DurationOptions</code>
        </legend>
        <div className="text-option-grid">
          <label className="field">
            <span>options.style</span>
            <select value={style} onChange={(event) => setStyle(event.target.value as typeof style)}>
              <option value="clock">Clock</option>
              <option value="short">Short</option>
            </select>
          </label>
          <label className="check-field text-option-check">
            <input
              type="checkbox"
              checked={includeMilliseconds}
              onChange={(event) => setIncludeMilliseconds(event.target.checked)}
            />
            <span>options.includeMilliseconds · {style === "short" ? "ignored in short style" : "clock fraction"}</span>
          </label>
          <label className="check-field text-option-check">
            <input type="checkbox" checked={showWeeks} onChange={(event) => setShowWeeks(event.target.checked)} />
            <span>options.showWeeks · group complete weeks</span>
          </label>
          <label className="check-field text-option-check">
            <input type="checkbox" checked={showYears} onChange={(event) => setShowYears(event.target.checked)} />
            <span>options.showYears · group fixed 365-day years</span>
          </label>
        </div>
      </fieldset>
      <div className="data-result">
        <span>{result.ok ? "Duration" : "Invalid duration"}</span>
        <output>{result.ok ? result.value : result.error}</output>
        <CopyButton value={result.ok ? result.value : ""} />
      </div>
    </FormatToolCompletion>
  );
}
