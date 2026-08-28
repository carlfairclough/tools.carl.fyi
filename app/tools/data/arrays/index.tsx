"use client";

import { useState } from "react";
import { applySavedOrder, moveItem } from "../../../../packages/data/src/index";
import { fromThrowable } from "../../../../packages/runtime/src/index";
import { CopyButton, DataToolCompletion } from "../../shared";

type Outcome<T> = { ok: true; value: T } | { ok: false; error: string };

const json = JSON.stringify;

function buildSnippet({
  mode,
  items,
  savedIds,
  idStrategy,
  from,
  to,
  result,
}: {
  mode: "move" | "restore";
  items: string[];
  savedIds: string[];
  idStrategy: "identity" | "lowercase";
  from: number;
  to: number;
  result: Outcome<string[]>;
}) {
  return mode === "move"
    ? `import { moveItem } from "@carl.fyi/data";\n\nconst items = ${json(items)};\nconst reordered = moveItem(items, ${from}, ${to});\n// ${result.ok ? `=> ${json(result.value)}` : `throws RangeError: ${result.error}`}`
    : `import { applySavedOrder } from "@carl.fyi/data";\n\nconst items = ${json(items)};\nconst savedIds = ${json(savedIds)};\nconst getId = (item: string) => ${idStrategy === "lowercase" ? "item.toLowerCase()" : "item"};\n\nconst reordered = applySavedOrder(items, savedIds, getId);\n// => ${result.ok ? json(result.value) : "[]"}`;
}

export function ArraysTool() {
  const [mode, setMode] = useState<"move" | "restore">("move");
  const [input, setInput] = useState("alpha, bravo, charlie, delta");
  const [savedInput, setSavedInput] = useState("delta, alpha");
  const [idStrategy, setIdStrategy] = useState<"identity" | "lowercase">("identity");
  const [from, setFrom] = useState(0);
  const [to, setTo] = useState(2);
  const items = input
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  const savedIds = savedInput
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  const maxIndex = Math.max(0, items.length - 1);
  const effectiveFrom = Math.min(from, maxIndex);
  const effectiveTo = Math.min(to, maxIndex);
  const getId = (item: string) => (idStrategy === "lowercase" ? item.toLowerCase() : item);
  const result = fromThrowable(
    () => (mode === "move" ? moveItem(items, effectiveFrom, effectiveTo) : applySavedOrder(items, savedIds, getId)),
    (error) => (error instanceof Error ? error.message : String(error)),
  );
  const source = buildSnippet({ mode, items, savedIds, idStrategy, from: effectiveFrom, to: effectiveTo, result });

  return (
    <DataToolCompletion id="arrays" code={source}>
      <div className="array-mode-switch" role="group" aria-label="Array order operation">
        <button type="button" aria-pressed={mode === "move"} onClick={() => setMode("move")}>
          Move item
        </button>
        <button type="button" aria-pressed={mode === "restore"} onClick={() => setMode("restore")}>
          Restore order
        </button>
      </div>
      <p className="array-mode-description">
        {mode === "move"
          ? "Move one item to a new index. The original array stays unchanged."
          : "Reapply a stored list of IDs. Items not in that list are appended in their current order."}
      </p>
      <label className="field">
        <span>items · comma-separated</span>
        <textarea value={input} onChange={(event) => setInput(event.target.value)} rows={3} />
      </label>
      <fieldset className="text-option-group" disabled={mode !== "move"}>
        <legend>
          <code>moveItem</code> parameters {mode !== "move" && "· select Move item to edit"}
        </legend>
        <div className="split range-field">
          <label className="field">
            <span>
              fromIndex · {items[effectiveFrom] ?? "none"} ({effectiveFrom})
            </span>
            <input
              type="range"
              min="0"
              max={maxIndex}
              value={effectiveFrom}
              disabled={!items.length}
              onChange={(event) => setFrom(Number(event.target.value))}
            />
          </label>
          <label className="field">
            <span>toIndex · {effectiveTo}</span>
            <input
              type="range"
              min="0"
              max={maxIndex}
              value={effectiveTo}
              disabled={!items.length}
              onChange={(event) => setTo(Number(event.target.value))}
            />
          </label>
        </div>
      </fieldset>
      <fieldset className="text-option-group" disabled={mode !== "restore"}>
        <legend>
          <code>applySavedOrder</code> parameters {mode !== "restore" && "· select Restore order to edit"}
        </legend>
        <div className="split range-field">
          <label className="field">
            <span>savedIds · comma-separated</span>
            <input value={savedInput} onChange={(event) => setSavedInput(event.target.value)} />
          </label>
          <label className="field">
            <span>getId · identifier strategy</span>
            <select value={idStrategy} onChange={(event) => setIdStrategy(event.target.value as typeof idStrategy)}>
              <option value="identity">Use item text</option>
              <option value="lowercase">Lower-case item text</option>
            </select>
          </label>
        </div>
      </fieldset>
      <div className="data-result">
        <span>{result.ok ? "Reordered copy · source unchanged" : "Invalid array operation"}</span>
        <output>{result.ok ? JSON.stringify(result.value) : result.error}</output>
        <CopyButton value={result.ok ? JSON.stringify(result.value) : ""} />
      </div>
    </DataToolCompletion>
  );
}
