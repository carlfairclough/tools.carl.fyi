"use client";

import { useState } from "react";
import { fromThrowable } from "../../../../packages/runtime/src/index";
import { joinPath } from "../../../../packages/text/src/index";
import { TextToolCompletion } from "../../shared";

type Outcome<T> = { ok: true; value: T } | { ok: false; error: string };

const json = JSON.stringify;

function buildSnippet(parent: string, name: string, result: Outcome<string>) {
  return result.ok
    ? `import { joinPath } from "@carl.fyi/text";\n\nconst path = joinPath(${json(parent)}, ${json(name)});\n\n// ${result.value}`
    : `import { joinPath } from "@carl.fyi/text";\n\njoinPath(${json(parent)}, ${json(name)});\n// throws TypeError: ${result.error}`;
}

export function PathTool() {
  const [parent, setParent] = useState("https://tools.carl.fyi/packages/");
  const [name, setName] = useState("/text/");
  const result = fromThrowable(
    () => joinPath(parent, name),
    (error) => (error instanceof Error ? error.message : String(error)),
  );
  const snippet = buildSnippet(parent, name, result);
  return (
    <TextToolCompletion id="markdown-path" code={snippet}>
      <div className="split">
        <label className="field">
          <span>Parent path</span>
          <input value={parent} onChange={(event) => setParent(event.target.value)} />
        </label>
        <label className="field">
          <span>Name</span>
          <input value={name} onChange={(event) => setName(event.target.value)} />
        </label>
      </div>
      <div className="data-result">
        <span>{result.ok ? "Joined path" : "Invalid path"}</span>
        <output>{result.ok ? result.value : result.error}</output>
      </div>
    </TextToolCompletion>
  );
}
