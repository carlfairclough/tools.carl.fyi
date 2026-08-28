"use client";

import { useEffect, useState } from "react";
import { fromThrowable } from "../../../../packages/runtime/src/index";
import { safeRelativePath, sanitizeFileName } from "../../../../packages/text/src/index";
import { TextToolCompletion } from "../../shared";
import { replaceUrlParams } from "../../../url-params";

type Outcome<T> = { ok: true; value: T } | { ok: false; error: string };

const json = JSON.stringify;

function buildSnippet({
  fileName,
  replacement,
  maxLength,
  fallback,
  clean,
  path,
  allowHidden,
  safePath,
}: {
  fileName: string;
  replacement: string;
  maxLength: number;
  fallback: string;
  clean: Outcome<string>;
  path: string;
  allowHidden: boolean;
  safePath: string | null;
}) {
  return `import { safeRelativePath, sanitizeFileName } from "@carl.fyi/text";\n\nconst fileNameOptions = {\n  replacement: ${json(replacement)}, // optional\n  maxLength: ${maxLength}, // optional\n  fallback: ${json(fallback)}, // optional\n};\nconst fileName = sanitizeFileName(\n  ${json(fileName)},\n  fileNameOptions, // optional\n);\n// => ${clean.ok ? json(clean.value) : `throws: ${clean.error}`}\n\nconst pathOptions = {\n  allowHidden: ${allowHidden}, // optional\n};\nconst path = safeRelativePath(\n  ${json(path)},\n  pathOptions, // optional\n);\n// => ${json(safePath)}`;
}

const fileToolDefaults = {
  fileName: "Q3/Q4: final?.pdf",
  replacement: "-",
  maxLength: 255,
  fallback: "untitled",
  path: "notes/2026/plan.md",
  allowHidden: false,
} as const;

function positiveIntegerParam(value: string | undefined, fallback: number) {
  const parsed = Number(value);
  return value !== undefined && Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

export function FilesTool({ initialParams = {} }: { initialParams?: Readonly<Record<string, string>> }) {
  const [fileName, setFileName] = useState(initialParams.fileName ?? fileToolDefaults.fileName);
  const [replacement, setReplacement] = useState(initialParams.replacement ?? fileToolDefaults.replacement);
  const [maxLength, setMaxLength] = useState(() =>
    positiveIntegerParam(initialParams.maxLength, fileToolDefaults.maxLength),
  );
  const [fallback, setFallback] = useState(initialParams.fallback ?? fileToolDefaults.fallback);
  const [path, setPath] = useState(initialParams.path ?? fileToolDefaults.path);
  const [allowHidden, setAllowHidden] = useState(
    initialParams.allowHidden === undefined ? fileToolDefaults.allowHidden : initialParams.allowHidden === "true",
  );
  const fileNameOptions = { replacement, maxLength, fallback };
  const pathOptions = { allowHidden };
  const clean = fromThrowable(
    () => sanitizeFileName(fileName, fileNameOptions),
    (error) => (error instanceof Error ? error.message : String(error)),
  );
  const safePath = safeRelativePath(path, pathOptions);
  const source = buildSnippet({ fileName, replacement, maxLength, fallback, clean, path, allowHidden, safePath });

  useEffect(
    () =>
      replaceUrlParams({
        tool: "files",
        fileName,
        replacement,
        maxLength: String(maxLength),
        fallback,
        path,
        allowHidden: String(allowHidden),
      }),
    [allowHidden, fallback, fileName, maxLength, path, replacement],
  );

  return (
    <TextToolCompletion id="files" code={source}>
      <label className="field">
        <span>input · filename</span>
        <input value={fileName} onChange={(event) => setFileName(event.target.value)} />
      </label>
      <fieldset className="text-option-group">
        <legend>
          <code>SanitizeFileNameOptions</code>
        </legend>
        <div className="text-option-grid">
          <label className="field">
            <span>options.replacement</span>
            <input value={replacement} onChange={(event) => setReplacement(event.target.value)} spellCheck={false} />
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
      <label className="field">
        <span>input · relative path</span>
        <input value={path} onChange={(event) => setPath(event.target.value)} />
      </label>
      <fieldset className="text-option-group">
        <legend>
          <code>safeRelativePath options</code>
        </legend>
        <label className="check-field">
          <input type="checkbox" checked={allowHidden} onChange={(event) => setAllowHidden(event.target.checked)} />
          <span>options.allowHidden</span>
        </label>
      </fieldset>
      <div className="split text-tool-results">
        <div className="mini-result">
          <b>Sanitised filename</b>
          <code className={clean.ok ? "" : "error-result"}>{clean.ok ? clean.value : clean.error}</code>
        </div>
        <div className="mini-result">
          <b>Safe relative path</b>
          <code>{safePath ?? "null · unsafe path"}</code>
        </div>
      </div>
    </TextToolCompletion>
  );
}
