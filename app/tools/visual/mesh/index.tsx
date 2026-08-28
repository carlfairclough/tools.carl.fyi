"use client";

import { useState } from "react";
import { seededMeshGradient } from "../../../../packages/visual/src/index";
import { useToolUsage } from "../../../tool-usage";
import { CopyButton } from "../../shared";

const json = JSON.stringify;

function buildSnippet(seed: string, options: object, backgroundColor: string) {
  return `import { seededMeshGradient } from "@carl.fyi/visual";\n\nconst mesh = seededMeshGradient(${json(seed)}, ${json(options)}); // options optional\n// => ${json(backgroundColor)}`;
}

export function MeshTool() {
  const [seed, setSeed] = useState("carl.fyi");
  const [stops, setStops] = useState(7);
  const [saturation, setSaturation] = useState(88);
  const [lightness, setLightness] = useState(72);
  const [spread, setSpread] = useState(55);
  const options = { stops, saturation, lightness, spread };
  const mesh = seededMeshGradient(seed, options);
  const css = `background-color: ${mesh.backgroundColor};\nbackground-image: ${mesh.backgroundImage};`;
  useToolUsage(buildSnippet(seed, options, mesh.backgroundColor));
  return (
    <div className="tool-form">
      <label className="field">
        <span>seed</span>
        <input value={seed} onChange={(event) => setSeed(event.target.value)} />
      </label>
      <div className="text-option-grid">
        <label className="field">
          <span>options.stops · {stops}</span>
          <input
            type="range"
            min="2"
            max="16"
            value={stops}
            onChange={(event) => setStops(Number(event.target.value))}
          />
        </label>
        <label className="field">
          <span>options.saturation · {saturation}%</span>
          <input
            type="range"
            min="0"
            max="100"
            value={saturation}
            onChange={(event) => setSaturation(Number(event.target.value))}
          />
        </label>
        <label className="field">
          <span>options.lightness · {lightness}%</span>
          <input
            type="range"
            min="10"
            max="95"
            value={lightness}
            onChange={(event) => setLightness(Number(event.target.value))}
          />
        </label>
        <label className="field">
          <span>options.spread · {spread}%</span>
          <input
            type="range"
            min="20"
            max="90"
            value={spread}
            onChange={(event) => setSpread(Number(event.target.value))}
          />
        </label>
      </div>
      <div
        className="mesh-preview"
        style={{ backgroundColor: mesh.backgroundColor, backgroundImage: mesh.backgroundImage }}
      >
        <span>{seed || "empty seed"}</span>
      </div>
      <div className="code-result">
        <code>{css}</code>
        <CopyButton value={css} label="Copy CSS" />
      </div>
    </div>
  );
}
