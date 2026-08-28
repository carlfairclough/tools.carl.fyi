"use client";

import { useState } from "react";
import { compactNumber } from "../../../../packages/format/src/index";
import { fromThrowable } from "../../../../packages/runtime/src/index";
import { CopyButton, FormatToolCompletion } from "../../shared";

type Outcome<T> = { ok: true; value: T } | { ok: false; error: string };

const json = JSON.stringify;

function buildSnippet({
  value,
  locale,
  digitsInput,
  digits,
  result,
}: {
  value: string;
  locale: string;
  digitsInput: string;
  digits: number | undefined;
  result: Outcome<string>;
}) {
  const optionLines = [
    locale ? `  locale: ${json(locale)}, // optional` : "",
    digits === undefined ? "" : `  maximumFractionDigits: Number(${json(digitsInput)}), // optional`,
  ]
    .filter(Boolean)
    .join("\n");
  return `import { compactNumber } from "@carl.fyi/format";\n\nconst value = Number(${json(value)});\nconst options = {\n${optionLines}\n} as const;\nconst compact = compactNumber(\n  value,\n  options, // optional\n);\n// ${result.ok ? `=> ${json(result.value)}` : `throws: ${result.error}`}`;
}

function numberFromInput(value: string) {
  return value.trim() === "" ? Number.NaN : Number(value);
}

function optionalNumberFromInput(value: string) {
  return value.trim() === "" ? undefined : Number(value);
}

export function CompactNumberTool() {
  const [value, setValue] = useState("1250000");
  const [locale, setLocale] = useState("en-US");
  const [digitsInput, setDigitsInput] = useState("1");
  const digits = optionalNumberFromInput(digitsInput);
  const options = { ...(locale ? { locale } : {}), ...(digits === undefined ? {} : { maximumFractionDigits: digits }) };
  const result = fromThrowable(
    () => compactNumber(numberFromInput(value), options),
    (error) => (error instanceof Error ? error.message : String(error)),
  );
  const source = buildSnippet({ value, locale, digitsInput, digits, result });
  return (
    <FormatToolCompletion id="compact" code={source}>
      <label className="field">
        <span>value · finite number</span>
        <input inputMode="decimal" value={value} onChange={(event) => setValue(event.target.value)} />
      </label>
      <fieldset className="text-option-group">
        <legend>
          <code>CompactNumberOptions</code>
        </legend>
        <div className="split">
          <label className="field">
            <span>options.locale · empty uses runtime</span>
            <input value={locale} onChange={(event) => setLocale(event.target.value)} />
          </label>
          <label className="field">
            <span>options.maximumFractionDigits · empty uses dynamic default</span>
            <input
              type="number"
              min="0"
              max="20"
              step="1"
              value={digitsInput}
              onChange={(event) => setDigitsInput(event.target.value)}
            />
          </label>
        </div>
      </fieldset>
      <div className="data-result">
        <span>{result.ok ? "Compact value" : "Invalid number or options"}</span>
        <output>{result.ok ? result.value : result.error}</output>
        <CopyButton value={result.ok ? result.value : ""} />
      </div>
    </FormatToolCompletion>
  );
}
