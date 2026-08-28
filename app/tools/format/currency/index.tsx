"use client";

import { useState } from "react";
import { formatCurrency } from "../../../../packages/format/src/index";
import { fromThrowable } from "../../../../packages/runtime/src/index";
import { CopyButton, FormatToolCompletion } from "../../shared";

type Outcome<T> = { ok: true; value: T } | { ok: false; error: string };

const json = JSON.stringify;

function buildSnippet({
  value,
  currency,
  locale,
  maximumDigitsInput,
  minimumDigitsInput,
  maximumFractionDigits,
  minimumFractionDigits,
  result,
}: {
  value: string;
  currency: string;
  locale: string;
  maximumDigitsInput: string;
  minimumDigitsInput: string;
  maximumFractionDigits: number | undefined;
  minimumFractionDigits: number | undefined;
  result: Outcome<string>;
}) {
  const optionLines = [
    currency ? `  currency: ${json(currency)}, // optional` : "",
    locale ? `  locale: ${json(locale)}, // optional` : "",
    maximumFractionDigits === undefined
      ? ""
      : `  maximumFractionDigits: Number(${json(maximumDigitsInput)}), // optional`,
    minimumFractionDigits === undefined
      ? ""
      : `  minimumFractionDigits: Number(${json(minimumDigitsInput)}), // optional`,
  ]
    .filter(Boolean)
    .join("\n");
  return `import { formatCurrency } from "@carl.fyi/format";\n\nconst value = Number(${json(value)});\nconst options = {\n${optionLines}\n} as const;\nconst formatted = formatCurrency(\n  value,\n  options, // optional\n);\n// ${result.ok ? `=> ${json(result.value)}` : `throws: ${result.error}`}`;
}

function numberFromInput(value: string) {
  return value.trim() === "" ? Number.NaN : Number(value);
}

function optionalNumberFromInput(value: string) {
  return value.trim() === "" ? undefined : Number(value);
}

export function CurrencyTool() {
  const [value, setValue] = useState("0.00425");
  const [currency, setCurrency] = useState("USD");
  const [locale, setLocale] = useState("en-US");
  const [maximumDigitsInput, setMaximumDigitsInput] = useState("6");
  const [minimumDigitsInput, setMinimumDigitsInput] = useState("0");
  const maximumFractionDigits = optionalNumberFromInput(maximumDigitsInput);
  const minimumFractionDigits = optionalNumberFromInput(minimumDigitsInput);
  const options = {
    ...(currency ? { currency } : {}),
    ...(locale ? { locale } : {}),
    ...(maximumFractionDigits === undefined ? {} : { maximumFractionDigits }),
    ...(minimumFractionDigits === undefined ? {} : { minimumFractionDigits }),
  };
  const result = fromThrowable(
    () => formatCurrency(numberFromInput(value), options),
    (error) => (error instanceof Error ? error.message : String(error)),
  );
  const source = buildSnippet({
    value,
    currency,
    locale,
    maximumDigitsInput,
    minimumDigitsInput,
    maximumFractionDigits,
    minimumFractionDigits,
    result,
  });
  return (
    <FormatToolCompletion id="currency" code={source}>
      <label className="field">
        <span>value · monetary amount</span>
        <input inputMode="decimal" value={value} onChange={(event) => setValue(event.target.value)} />
      </label>
      <fieldset className="text-option-group">
        <legend>
          <code>CurrencyOptions</code>
        </legend>
        <div className="text-option-grid">
          <label className="field">
            <span>options.currency</span>
            <input value={currency} onChange={(event) => setCurrency(event.target.value.toUpperCase())} maxLength={3} />
          </label>
          <label className="field">
            <span>options.locale</span>
            <input value={locale} onChange={(event) => setLocale(event.target.value)} />
          </label>
          <label className="field">
            <span>options.maximumFractionDigits · empty uses dynamic default</span>
            <input
              type="number"
              min="0"
              max="20"
              value={maximumDigitsInput}
              onChange={(event) => setMaximumDigitsInput(event.target.value)}
            />
          </label>
          <label className="field">
            <span>options.minimumFractionDigits</span>
            <input
              type="number"
              min="0"
              max="20"
              value={minimumDigitsInput}
              onChange={(event) => setMinimumDigitsInput(event.target.value)}
            />
          </label>
        </div>
      </fieldset>
      <div className="data-result">
        <span>{result.ok ? "Formatted amount" : "Invalid amount or options"}</span>
        <output>{result.ok ? result.value : result.error}</output>
        <CopyButton value={result.ok ? result.value : ""} />
      </div>
    </FormatToolCompletion>
  );
}
