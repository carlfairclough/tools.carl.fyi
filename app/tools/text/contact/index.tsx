"use client";

import { useState } from "react";
import { fromThrowable } from "../../../../packages/runtime/src/index";
import { extractMentions, isLikelyEmail } from "../../../../packages/text/src/index";
import { TextToolCompletion } from "../../shared";

type Outcome<T> = { ok: true; value: T } | { ok: false; error: string };

const json = JSON.stringify;

function buildSnippet({
  email,
  valid,
  prefix,
  allowDots,
  caseSensitive,
  text,
  mentions,
}: {
  email: string;
  valid: boolean;
  prefix: string;
  allowDots: boolean;
  caseSensitive: boolean;
  text: string;
  mentions: Outcome<string[]>;
}) {
  return `import { extractMentions, isLikelyEmail } from "@carl.fyi/text";\n\nconst valid = isLikelyEmail(${json(email)});\n// => ${valid}\n\nconst options = {\n  prefix: ${json(prefix)}, // optional\n  allowDots: ${allowDots}, // optional\n  caseSensitive: ${caseSensitive}, // optional\n};\nconst mentions = extractMentions(\n  ${json(text)},\n  options, // optional\n);\n// => ${mentions.ok ? json(mentions.value) : `throws: ${mentions.error}`}`;
}

export function ContactTool() {
  const [email, setEmail] = useState("carl@example.com");
  const [text, setText] = useState("Thanks @Ada and @grace_hopper. Loop in @ada too.");
  const [prefix, setPrefix] = useState("@");
  const [allowDots, setAllowDots] = useState(false);
  const [caseSensitive, setCaseSensitive] = useState(false);
  const options = { prefix, allowDots, caseSensitive };
  const mentions = fromThrowable(
    () => extractMentions(text, options),
    (error) => (error instanceof Error ? error.message : String(error)),
  );
  const valid = isLikelyEmail(email);
  const source = buildSnippet({ email, valid, prefix, allowDots, caseSensitive, text, mentions });
  return (
    <TextToolCompletion id="contact" code={source}>
      <label className="field">
        <span>value · email-shaped input</span>
        <input value={email} onChange={(event) => setEmail(event.target.value)} />
      </label>
      <span className={"status " + (valid ? "valid" : "invalid")}>{valid ? "Likely email" : "Invalid shape"}</span>
      <label className="field range-field">
        <span>text · containing mentions</span>
        <textarea value={text} onChange={(event) => setText(event.target.value)} rows={5} />
      </label>
      <fieldset className="text-option-group">
        <legend>
          <code>MentionOptions</code>
        </legend>
        <div className="text-option-grid">
          <label className="field">
            <span>options.prefix</span>
            <input value={prefix} onChange={(event) => setPrefix(event.target.value)} spellCheck={false} />
          </label>
          <label className="check-field text-option-check">
            <input type="checkbox" checked={allowDots} onChange={(event) => setAllowDots(event.target.checked)} />
            <span>options.allowDots</span>
          </label>
          <label className="check-field text-option-check">
            <input
              type="checkbox"
              checked={caseSensitive}
              onChange={(event) => setCaseSensitive(event.target.checked)}
            />
            <span>options.caseSensitive</span>
          </label>
        </div>
      </fieldset>
      <div className="keyword-list">
        <span>Mentions</span>
        {mentions.ok ? (
          <>
            {mentions.value.map((mention) => (
              <b key={mention}>
                {prefix}
                {mention}
              </b>
            ))}
            {!mentions.value.length && <b>None</b>}
          </>
        ) : (
          <b>{mentions.error}</b>
        )}
      </div>
    </TextToolCompletion>
  );
}
