"use client";

import { useState } from "react";
import { formatBytes } from "../../../../packages/format/src/index";
import { fromThrowable } from "../../../../packages/runtime/src/index";
import { CopyButton, FormatToolCompletion } from "../../shared";

type Outcome<T> = { ok: true; value: T } | { ok: false; error: string };

const json = JSON.stringify;

function buildSnippet({
  value,
  base,
  digitsInput,
  maximumFractionDigits,
  locale,
  result,
}: {
  value: string;
  base: number;
  digitsInput: string;
  maximumFractionDigits: number | undefined;
  locale: string;
  result: Outcome<string>;
}) {
  const optionLines = [
    `  base: ${base}, // optional`,
    maximumFractionDigits === undefined ? "" : `  maximumFractionDigits: Number(${json(digitsInput)}), // optional`,
    locale ? `  locale: ${json(locale)}, // optional` : "",
  ]
    .filter(Boolean)
    .join("\n");
  return `import { formatBytes } from "@carl.fyi/format";\n\nconst bytes = Number(${json(value)});\nconst options = {\n${optionLines}\n} as const;\nconst formatted = formatBytes(\n  bytes,\n  options, // optional\n);\n// ${result.ok ? `=> ${json(result.value)}` : `throws: ${result.error}`}`;
}

function numberFromInput(value: string) {
  return value.trim() === "" ? Number.NaN : Number(value);
}

function optionalNumberFromInput(value: string) {
  return value.trim() === "" ? undefined : Number(value);
}

export function BytesTool() {
  const [value, setValue] = useState("18372910");
  const [base, setBase] = useState<1000 | 1024>(1024);
  const [digitsInput, setDigitsInput] = useState("1");
  const [locale, setLocale] = useState("en-US");
  const maximumFractionDigits = optionalNumberFromInput(digitsInput);
  const options = {
    base,
    ...(maximumFractionDigits === undefined ? {} : { maximumFractionDigits }),
    ...(locale ? { locale } : {}),
  };
  const result = fromThrowable(
    () => formatBytes(numberFromInput(value), options),
    (error) => (error instanceof Error ? error.message : String(error)),
  );
  const source = buildSnippet({ value, base, digitsInput, maximumFractionDigits, locale, result });
  return (
    <FormatToolCompletion id="bytes" code={source}>
      <label className="field">
        <span>bytes · non-negative count</span>
        <input inputMode="decimal" value={value} onChange={(event) => setValue(event.target.value)} />
      </label>
      <fieldset className="text-option-group">
        <legend>
          <code>ByteFormatOptions</code>
        </legend>
        <div className="text-option-grid">
          <label className="field">
            <span>options.base</span>
            <select value={base} onChange={(event) => setBase(Number(event.target.value) as 1000 | 1024)}>
              <option value="1024">1024 · binary KiB</option>
              <option value="1000">1000 · decimal kB</option>
            </select>
          </label>
          <label className="field">
            <span>options.maximumFractionDigits · empty uses dynamic default</span>
            <input
              type="number"
              min="0"
              max="20"
              value={digitsInput}
              onChange={(event) => setDigitsInput(event.target.value)}
            />
          </label>
          <label className="field">
            <span>options.locale · empty uses runtime</span>
            <input value={locale} onChange={(event) => setLocale(event.target.value)} />
          </label>
        </div>
      </fieldset>
      <div className="data-result">
        <span>{result.ok ? "File size" : "Invalid byte count or options"}</span>
        <output>{result.ok ? result.value : result.error}</output>
        <CopyButton value={result.ok ? result.value : ""} />
      </div>
    </FormatToolCompletion>
  );
}
