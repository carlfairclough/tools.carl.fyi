"use client";

import { useState } from "react";
import { fromThrowable } from "../../../../packages/runtime/src/index";
import { branchSlug, ticketBranchName } from "../../../../packages/text/src/index";
import { CopyButton, TextToolCompletion } from "../../shared";

type Outcome<T> = { ok: true; value: T } | { ok: false; error: string };

const json = JSON.stringify;

function buildSnippet({
  identifier,
  title,
  prefix,
  maxLength,
  fallback,
  titleSlug,
  branch,
}: {
  identifier: string;
  title: string;
  prefix: string;
  maxLength: number;
  fallback: string;
  titleSlug: Outcome<string>;
  branch: string;
}) {
  return `import { branchSlug, ticketBranchName } from "@carl.fyi/text";\n\nconst slugOptions = {\n  maxLength: ${maxLength}, // optional\n  fallback: ${json(fallback)}, // optional\n};\nconst titleSlug = branchSlug(\n  ${json(title)},\n  slugOptions, // optional\n);\n// => ${titleSlug.ok ? json(titleSlug.value) : `throws: ${titleSlug.error}`}\n\nconst branch = ticketBranchName(\n  ${json(identifier)},\n  ${json(title)},\n  ${json(prefix)}, // optional\n);\n// => ${json(branch)}`;
}

export function GitBranchTool() {
  const [identifier, setIdentifier] = useState("CF-123");
  const [title, setTitle] = useState("Add URL parser and tests");
  const [prefix, setPrefix] = useState("agent");
  const [maxLength, setMaxLength] = useState(40);
  const [fallback, setFallback] = useState("ticket");
  const slugOptions = { maxLength, fallback };
  const titleSlug = fromThrowable(
    () => branchSlug(title, slugOptions),
    (error) => (error instanceof Error ? error.message : String(error)),
  );
  const branch = ticketBranchName(identifier, title, prefix);
  const source = buildSnippet({ identifier, title, prefix, maxLength, fallback, titleSlug, branch });
  return (
    <TextToolCompletion id="git-branch" code={source}>
      <div className="text-option-grid">
        <label className="field">
          <span>ticketIdentifier</span>
          <input value={identifier} onChange={(event) => setIdentifier(event.target.value)} />
        </label>
        <label className="field">
          <span>ticketTitle / branchSlug text</span>
          <input value={title} onChange={(event) => setTitle(event.target.value)} />
        </label>
        <label className="field">
          <span>prefix</span>
          <input value={prefix} onChange={(event) => setPrefix(event.target.value)} />
        </label>
      </div>
      <fieldset className="text-option-group">
        <legend>
          <code>BranchSlugOptions</code>
        </legend>
        <div className="split">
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
        <span>Branch · title slug: {titleSlug.ok ? titleSlug.value : titleSlug.error}</span>
        <output>{branch}</output>
        <CopyButton value={branch} />
      </div>
    </TextToolCompletion>
  );
}
