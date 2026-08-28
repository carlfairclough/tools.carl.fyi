"use client";

import { useState } from "react";
import {
  generateTypographySource,
  H1 as TypeH1,
  H2 as TypeH2,
  P as TypeP,
  Typography as TypographyProvider,
  type TypographySteps,
} from "../../../../packages/react/src/index";
import { useToolUsage } from "../../../tool-usage";

const json = JSON.stringify;

function buildSnippet(steps: object, packageName: string) {
  return `import { generateTypographySource } from "@carl.fyi/react";\n\nconst steps = ${json(steps, null, 2)} as const;\nconst source = generateTypographySource(steps, ${json(packageName)}); // packageName optional\n// => a complete typography module`;
}

type EditableTypographyStep = "h1" | "h2" | "p";

const initialTypographySteps: Record<
  EditableTypographyStep,
  { size: number; weight: number; italic: boolean; color: string }
> = {
  h1: { size: 56, weight: 600, italic: false, color: "#172033" },
  h2: { size: 32, weight: 500, italic: false, color: "#334155" },
  p: { size: 16, weight: 400, italic: false, color: "text-slate-700" },
};

export function TypographyTool() {
  const [steps, setSteps] = useState(initialTypographySteps);
  const [packageName, setPackageName] = useState("@carl.fyi/react");
  const updateStep = <Key extends keyof (typeof initialTypographySteps)[EditableTypographyStep]>(
    step: EditableTypographyStep,
    key: Key,
    value: (typeof initialTypographySteps)[EditableTypographyStep][Key],
  ) => {
    setSteps((current) => ({ ...current, [step]: { ...current[step], [key]: value } }));
  };
  const source = generateTypographySource(steps satisfies TypographySteps, packageName);
  useToolUsage(buildSnippet(steps, packageName));

  return (
    <div className="tool-form typography-tool">
      <label className="field">
        <span>packageName · generated import</span>
        <input value={packageName} onChange={(event) => setPackageName(event.target.value)} />
      </label>
      <div className="typography-controls">
        {(Object.keys(steps) as EditableTypographyStep[]).map((name) => (
          <fieldset key={name}>
            <legend>{name.toUpperCase()}</legend>
            <label className="field">
              <span>Size · {steps[name].size}px</span>
              <input
                type="range"
                min={name === "p" ? 12 : 18}
                max={name === "p" ? 28 : 96}
                value={steps[name].size}
                onChange={(event) => updateStep(name, "size", Number(event.target.value))}
              />
            </label>
            <label className="field">
              <span>Weight</span>
              <select
                value={steps[name].weight}
                onChange={(event) => updateStep(name, "weight", Number(event.target.value))}
              >
                <option value="300">300 · Light</option>
                <option value="400">400 · Regular</option>
                <option value="500">500 · Medium</option>
                <option value="600">600 · Semibold</option>
                <option value="700">700 · Bold</option>
                <option value="800">800 · Extra bold</option>
              </select>
            </label>
            <label className="field">
              <span>Colour or utility class</span>
              <input
                value={steps[name].color}
                onChange={(event) => updateStep(name, "color", event.target.value)}
                spellCheck={false}
              />
            </label>
            <label className="check-field">
              <input
                type="checkbox"
                checked={steps[name].italic}
                onChange={(event) => updateStep(name, "italic", event.target.checked)}
              />
              <span>Italic</span>
            </label>
          </fieldset>
        ))}
      </div>
      <div className="typography-preview">
        <span>Live component preview</span>
        <TypographyProvider steps={steps}>
          <TypeH1>Useful things for making things.</TypeH1>
          <TypeH2 as="h3">A scale with semantic defaults.</TypeH2>
          <TypeP>
            Each component gets its visual step from the provider, while the <code>as</code> prop controls the HTML
            element it renders.
          </TypeP>
        </TypographyProvider>
      </div>
      <div className="field">
        <span>Generated module</span>
        <pre className="text-result">{source}</pre>
      </div>
    </div>
  );
}
