"use client";

import { useState } from "react";
import { richTextToHtml } from "../../../../packages/text/src/index";
import { CopyButton, TextToolCompletion } from "../../shared";

const json = JSON.stringify;

function buildSnippet({
  blockType,
  level,
  text,
  link,
  bold,
  italic,
  code,
  html,
}: {
  blockType: "paragraph" | "heading";
  level: number;
  text: string;
  link: string;
  bold: boolean;
  italic: boolean;
  code: boolean;
  html: string;
}) {
  const levelLine = blockType === "heading" ? `    level: ${level}, // optional\n` : "";
  const content = `[\n  {\n    type: ${json(blockType)},\n${levelLine}    children: [\n      {\n        text: ${json(text)},\n        bold: ${bold}, // optional\n        italic: ${italic}, // optional\n        code: ${code}, // optional\n        link: ${json(link)}, // optional\n      },\n    ],\n  },\n] as const`;
  return `import { richTextToHtml } from "@carl.fyi/text";\n\nconst content = ${content};\n\nconst html = richTextToHtml(content);\n// => ${json(html)}`;
}

export function RichTextTool() {
  const [blockType, setBlockType] = useState<"paragraph" | "heading">("paragraph");
  const [level, setLevel] = useState<1 | 2 | 3 | 4 | 5 | 6>(2);
  const [text, setText] = useState("Small tools, safely rendered.");
  const [link, setLink] = useState("https://tools.carl.fyi");
  const [bold, setBold] = useState(true);
  const [italic, setItalic] = useState(false);
  const [code, setCode] = useState(false);
  const content = [
    { type: blockType, ...(blockType === "heading" ? { level } : {}), children: [{ text, bold, italic, code, link }] },
  ];
  const html = richTextToHtml(content);
  const source = buildSnippet({ blockType, level, text, link, bold, italic, code, html });
  return (
    <TextToolCompletion id="rich-text" code={source}>
      <div className="match-columns">
        <div>
          <div className="split">
            <label className="field">
              <span>block.type</span>
              <select value={blockType} onChange={(event) => setBlockType(event.target.value as typeof blockType)}>
                <option value="paragraph">Paragraph</option>
                <option value="heading">Heading</option>
              </select>
            </label>
            <label className="field">
              <span>block.level</span>
              <select
                value={level}
                disabled={blockType !== "heading"}
                onChange={(event) => setLevel(Number(event.target.value) as typeof level)}
              >
                {[1, 2, 3, 4, 5, 6].map((item) => (
                  <option value={item} key={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label className="field">
            <span>children[0].text</span>
            <textarea value={text} onChange={(event) => setText(event.target.value)} rows={4} />
          </label>
          <label className="field range-field">
            <span>children[0].link · optional HTTP URL</span>
            <input value={link} onChange={(event) => setLink(event.target.value)} />
          </label>
          <fieldset className="text-option-group">
            <legend>
              <code>Inline formatting</code>
            </legend>
            <div className="text-boolean-options">
              <label className="check-field">
                <input type="checkbox" checked={bold} onChange={(event) => setBold(event.target.checked)} />
                <span>children[0].bold</span>
              </label>
              <label className="check-field">
                <input type="checkbox" checked={italic} onChange={(event) => setItalic(event.target.checked)} />
                <span>children[0].italic</span>
              </label>
              <label className="check-field">
                <input type="checkbox" checked={code} onChange={(event) => setCode(event.target.checked)} />
                <span>children[0].code</span>
              </label>
            </div>
          </fieldset>
        </div>
        <div className="field">
          <span>Safe preview</span>
          <div className="rich-text-preview" dangerouslySetInnerHTML={{ __html: html }} />
        </div>
      </div>
      <div className="code-result">
        <code>{html}</code>
        <CopyButton value={html} label="Copy HTML" />
      </div>
    </TextToolCompletion>
  );
}
