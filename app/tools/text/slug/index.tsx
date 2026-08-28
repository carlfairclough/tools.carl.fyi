"use client";

import { useState } from "react";
import { fromThrowable } from "../../../../packages/runtime/src/index";
import { slugify } from "../../../../packages/text/src/index";
import { CopyButton, TextToolCompletion } from "../../shared";

type Outcome<T> = { ok: true; value: T } | { ok: false; error: string };

const json = JSON.stringify;

function buildSnippet({
  input,
  separator,
  maxLength,
  fallback,
  result,
}: {
  input: string;
  separator: string;
  maxLength: number;
  fallback: string;
  result: Outcome<string>;
}) {
  const options = `{\n  separator: ${json(separator)}, // optional\n  maxLength: ${maxLength}, // optional\n  fallback: ${json(fallback)}, // optional\n}`;
  const call = `slugify(\n  ${json(input)},\n  options, // optional\n);`;
  return result.ok
    ? `import { slugify } from "@carl.fyi/text";\n\nconst options = ${options};\n\nconst slug = ${call}\n// => ${json(result.value)}`
    : `import { slugify } from "@carl.fyi/text";\n\nconst options = ${options};\n\n${call}\n// throws: ${result.error}`;
}

export function SlugTool() {
  const [input, setInput] = useState("Useful things for making things");
  const [separator, setSeparator] = useState("-");
  const [maxLength, setMaxLength] = useState(64);
  const [fallback, setFallback] = useState("untitled");
  const options = { separator, maxLength, fallback };
  const result = fromThrowable(
    () => slugify(input, options),
    (error) => (error instanceof Error ? error.message : String(error)),
  );
  const source = buildSnippet({ input, separator, maxLength, fallback, result });
  return (
    <TextToolCompletion id="slug" code={source}>
      <label className="field">
        <span>Input · title or phrase</span>
        <textarea value={input} onChange={(event) => setInput(event.target.value)} rows={3} />
      </label>
      <fieldset className="text-option-group">
        <legend>
          <code>SlugifyOptions</code>
        </legend>
        <div className="text-option-grid">
          <label className="field">
            <span>options.separator</span>
            <input value={separator} onChange={(event) => setSeparator(event.target.value)} spellCheck={false} />
          </label>
          <label className="field">
            <span>options.maxLength</span>
            <input
              type="number"
              min="1"
              step="1"
              value={maxLength}
              onChange={(event) => setMaxLength(Number(event.target.value))}
            />
          </label>
          <label className="field">
            <span>options.fallback</span>
            <input value={fallback} onChange={(event) => setFallback(event.target.value)} />
          </label>
        </div>
      </fieldset>
      <div className="data-result">
        <span>{result.ok ? "Slug" : "Invalid options"}</span>
        <output className={result.ok ? "" : "error-result"}>{result.ok ? result.value : result.error}</output>
        <CopyButton value={result.ok ? result.value : ""} />
      </div>
    </TextToolCompletion>
  );
}
