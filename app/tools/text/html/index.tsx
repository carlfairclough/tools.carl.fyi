"use client";

import { useState } from "react";
import { htmlToText } from "../../../../packages/text/src/index";
import { CopyButton, TextToolCompletion } from "../../shared";

const json = JSON.stringify;

function buildSnippet(functionName: "htmlToText" | "markdownToText", input: string, result: string) {
  return `import { ${functionName} } from "@carl.fyi/text";\n\nconst text = ${functionName}(${json(input)});\n// => ${json(result)}`;
}

export function HtmlTool() {
  const [input, setInput] = useState(
    "<article><h1>Useful things</h1><p>Small tools, <strong>properly</strong> made.</p><script>console.log('ignored')</script><ul><li>Fast</li><li>Focused</li></ul></article>",
  );
  const result = htmlToText(input);
  return (
    <TextConversion
      id="html"
      functionName="htmlToText"
      inputLabel="HTML input"
      input={input}
      setInput={setInput}
      result={result}
    />
  );
}

function TextConversion({
  id,
  functionName,
  inputLabel,
  input,
  setInput,
  result,
}: {
  id: "html" | "markdown";
  functionName: "htmlToText" | "markdownToText";
  inputLabel: string;
  input: string;
  setInput: (value: string) => void;
  result: string;
}) {
  const source = buildSnippet(functionName, input, result);
  return (
    <TextToolCompletion id={id} code={source}>
      <div className="match-columns">
        <label className="field">
          <span>{inputLabel}</span>
          <textarea value={input} onChange={(event) => setInput(event.target.value)} rows={10} />
        </label>
        <div className="field">
          <span>Plain text</span>
          <pre className="text-result prose-result">{result}</pre>
        </div>
      </div>
      <div className="action-row">
        <span className="fine-print">{result.length} characters</span>
        <CopyButton value={result} />
      </div>
    </TextToolCompletion>
  );
}
