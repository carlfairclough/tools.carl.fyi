"use client";

import { useState } from "react";
import { renameMarkdownNoteLinks } from "../../../../packages/text/src/index";
import { TextToolCompletion } from "../../shared";

const json = JSON.stringify;

function buildSnippet(input: string, from: string, to: string, isFolder: boolean, result: unknown) {
  return `import { renameMarkdownNoteLinks } from "@carl.fyi/text";\n\nconst result = renameMarkdownNoteLinks(\n  ${json(input)},\n  ${json(from)},\n  ${json(to)},\n  ${isFolder}, // optional\n);\n\n// => ${json(result)}`;
}

export function MarkdownLinksTool() {
  const tick = String.fromCharCode(96);
  const example =
    "See [projects/old-name] and [the website](https://carl.fyi).\n\n" + tick + "[code-is-ignored]" + tick;
  const [input, setInput] = useState(example);
  const [from, setFrom] = useState("projects/old-name.md");
  const [to, setTo] = useState("projects/tools-catalogue.md");
  const [isFolder, setIsFolder] = useState(false);
  const result = renameMarkdownNoteLinks(input, from, to, isFolder);
  const source = buildSnippet(input, from, to, isFolder, result);
  return (
    <TextToolCompletion id="markdown-links" code={source}>
      <div className="match-columns">
        <label className="field">
          <span>content · Markdown</span>
          <textarea value={input} onChange={(event) => setInput(event.target.value)} rows={9} />
        </label>
        <div className="field">
          <span>
            Rewritten · {result.replacements} replacement{result.replacements === 1 ? "" : "s"}
          </span>
          <pre className="text-result prose-result">{result.value}</pre>
        </div>
      </div>
      <div className="text-option-grid">
        <label className="field">
          <span>fromPath</span>
          <input value={from} onChange={(event) => setFrom(event.target.value)} />
        </label>
        <label className="field">
          <span>toPath</span>
          <input value={to} onChange={(event) => setTo(event.target.value)} />
        </label>
        <label className="check-field text-option-check">
          <input type="checkbox" checked={isFolder} onChange={(event) => setIsFolder(event.target.checked)} />
          <span>isFolder</span>
        </label>
      </div>
    </TextToolCompletion>
  );
}
