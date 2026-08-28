"use client";

import { useMemo, useState } from "react";
import { scatterImageLayout, type Rect } from "../../../../packages/visual/src/index";
import { clearSavedScatterPositions, ImageScatter } from "../../../../packages/react/src/index";
import { useToolUsage } from "../../../tool-usage";

type AvoidZone = Rect & { key: number };

type ScatterControls = {
  seed: string;
  seedType: "text" | "number";
  count: number;
  idPrefix: string;
  width: number;
  height: number;
  automaticAspectRatio: boolean;
  aspectRatio: number;
  minSizeRatio: number;
  maxSizeRatio: number;
  gap: number;
  overlapRatio: number;
  maxAttemptsPerItem: number;
  draggable: boolean;
  savePositions: boolean;
  avoidZones: AvoidZone[];
};

const defaultControls: ScatterControls = {
  seed: "portfolio",
  seedType: "text",
  count: 7,
  idPrefix: "image",
  width: 800,
  height: 460,
  automaticAspectRatio: false,
  aspectRatio: 1,
  minSizeRatio: 0.14,
  maxSizeRatio: 0.25,
  gap: 8,
  overlapRatio: 0.18,
  maxAttemptsPerItem: 1500,
  draggable: true,
  savePositions: true,
  avoidZones: [{ key: 1, x: 270, y: 155, width: 260, height: 150 }],
};

const colors = ["#d9ff43", "#ff5c35", "#77a7ff", "#f3a6cf", "#ffcf52", "#9b7cff", "#5bd6bb", "#f28c52"];

function freshDefaults(): ScatterControls {
  return { ...defaultControls, avoidZones: defaultControls.avoidZones.map((zone) => ({ ...zone })) };
}

function buildSnippet(items: object[], bounds: object, options: object, placed: number, unplaced: number) {
  return `import { scatterImageLayout } from "@carl.fyi/visual";\n\nconst items = ${JSON.stringify(items, null, 2)};\nconst bounds = ${JSON.stringify(bounds, null, 2)};\nconst options = ${JSON.stringify(options, null, 2)};\n\nconst result = scatterImageLayout(items, bounds, options);\n// => ${placed} placed, ${unplaced} unplaced`;
}

export function ScatterTool() {
  const [controls, setControls] = useState(freshDefaults);
  const [resetVersion, setResetVersion] = useState(0);
  const seed = controls.seedType === "number" ? Number(controls.seed) || 0 : controls.seed;
  const bounds = useMemo(() => ({ width: controls.width, height: controls.height }), [controls.height, controls.width]);
  const items = useMemo(
    () =>
      Array.from({ length: controls.count }, (_, index) => ({
        id: `${controls.idPrefix || "image"}-${index + 1}`,
        ...(controls.automaticAspectRatio ? {} : { aspectRatio: controls.aspectRatio }),
      })),
    [controls.aspectRatio, controls.automaticAspectRatio, controls.count, controls.idPrefix],
  );
  const options = useMemo(
    () => ({
      seed,
      gap: controls.gap,
      maxAttemptsPerItem: controls.maxAttemptsPerItem,
      avoid: controls.avoidZones.map(({ x, y, width, height }) => ({ x, y, width, height })),
      minSizeRatio: controls.minSizeRatio,
      maxSizeRatio: controls.maxSizeRatio,
      overlapRatio: controls.overlapRatio,
    }),
    [
      controls.avoidZones,
      controls.gap,
      controls.maxAttemptsPerItem,
      controls.maxSizeRatio,
      controls.minSizeRatio,
      controls.overlapRatio,
      seed,
    ],
  );
  const result = useMemo(() => scatterImageLayout(items, bounds, options), [bounds, items, options]);
  const source = buildSnippet(items, bounds, options, result.placements.length, result.unplaced.length);
  useToolUsage(source);
  const storageKey = `tools-carl-fyi:image-scatter:${controls.seedType}:${String(seed)}:${controls.idPrefix}`;

  function setControl<Key extends keyof ScatterControls>(key: Key, value: ScatterControls[Key]) {
    setControls((current) => ({ ...current, [key]: value }));
  }

  function setZone(index: number, key: keyof Rect, value: number) {
    setControls((current) => ({
      ...current,
      avoidZones: current.avoidZones.map((zone, zoneIndex) => (zoneIndex === index ? { ...zone, [key]: value } : zone)),
    }));
  }

  function addZone() {
    setControls((current) => ({
      ...current,
      avoidZones: [
        ...current.avoidZones,
        {
          key: Math.max(0, ...current.avoidZones.map((zone) => zone.key)) + 1,
          x: Math.round(current.width * 0.4),
          y: Math.round(current.height * 0.4),
          width: Math.round(current.width * 0.2),
          height: Math.round(current.height * 0.2),
        },
      ],
    }));
  }

  function removeZone(index: number) {
    setControls((current) => ({
      ...current,
      avoidZones: current.avoidZones.filter((_, zoneIndex) => zoneIndex !== index),
    }));
  }

  function resetPositions() {
    clearSavedScatterPositions(storageKey);
    setResetVersion((version) => version + 1);
  }

  function resetAll() {
    clearSavedScatterPositions(storageKey);
    clearSavedScatterPositions(
      `tools-carl-fyi:image-scatter:${defaultControls.seedType}:${defaultControls.seed}:${defaultControls.idPrefix}`,
    );
    setControls(freshDefaults());
    setResetVersion((version) => version + 1);
  }

  return (
    <div className="tool-form scatter-tool">
      <div className="scatter-primary-controls">
        <label className="field">
          <span>Seed</span>
          <div className="compound-input">
            <select
              aria-label="Seed type"
              value={controls.seedType}
              onChange={(event) => setControl("seedType", event.target.value as ScatterControls["seedType"])}
            >
              <option value="text">Text</option>
              <option value="number">Number</option>
            </select>
            <input
              type={controls.seedType === "number" ? "number" : "text"}
              value={controls.seed}
              onChange={(event) => setControl("seed", event.target.value)}
            />
          </div>
        </label>
        <label className="field">
          <span>Image count</span>
          <input
            type="number"
            min="0"
            step="1"
            value={controls.count}
            onChange={(event) => setControl("count", Math.max(0, Math.round(Number(event.target.value))))}
          />
        </label>
        <label className="check-field">
          <input
            type="checkbox"
            checked={controls.draggable}
            onChange={(event) => setControl("draggable", event.target.checked)}
          />
          <span>Draggable</span>
        </label>
        <label className="check-field">
          <input
            type="checkbox"
            checked={controls.savePositions}
            disabled={!controls.draggable}
            onChange={(event) => setControl("savePositions", event.target.checked)}
          />
          <span>Save positions</span>
        </label>
      </div>

      <details className="scatter-control-panel" open>
        <summary>All layout controls</summary>
        <div className="scatter-control-grid">
          <fieldset>
            <legend>Canvas</legend>
            <label className="field">
              <span>Width</span>
              <input
                type="number"
                min="1"
                step="1"
                value={controls.width}
                onChange={(event) => setControl("width", Math.max(1, Number(event.target.value)))}
              />
            </label>
            <label className="field">
              <span>Height</span>
              <input
                type="number"
                min="1"
                step="1"
                value={controls.height}
                onChange={(event) => setControl("height", Math.max(1, Number(event.target.value)))}
              />
            </label>
          </fieldset>
          <fieldset>
            <legend>Items</legend>
            <label className="field">
              <span>ID prefix</span>
              <input value={controls.idPrefix} onChange={(event) => setControl("idPrefix", event.target.value)} />
            </label>
            <label className="check-field">
              <input
                type="checkbox"
                checked={controls.automaticAspectRatio}
                onChange={(event) => setControl("automaticAspectRatio", event.target.checked)}
              />
              <span>Automatic aspect ratios</span>
            </label>
            <label className="field">
              <span>Aspect ratio</span>
              <input
                type="number"
                min="0.000001"
                step="any"
                disabled={controls.automaticAspectRatio}
                value={controls.aspectRatio}
                onChange={(event) => setControl("aspectRatio", Math.max(0.000001, Number(event.target.value)))}
              />
            </label>
          </fieldset>
          <fieldset>
            <legend>Sizing</legend>
            <label className="field">
              <span>Minimum ratio · {controls.minSizeRatio.toFixed(2)}</span>
              <input
                type="range"
                min="0.02"
                max="0.9"
                step="0.01"
                value={controls.minSizeRatio}
                onChange={(event) =>
                  setControl("minSizeRatio", Math.min(Number(event.target.value), controls.maxSizeRatio))
                }
              />
            </label>
            <label className="field">
              <span>Maximum ratio · {controls.maxSizeRatio.toFixed(2)}</span>
              <input
                type="range"
                min="0.02"
                max="1"
                step="0.01"
                value={controls.maxSizeRatio}
                onChange={(event) =>
                  setControl("maxSizeRatio", Math.max(Number(event.target.value), controls.minSizeRatio))
                }
              />
            </label>
          </fieldset>
          <fieldset>
            <legend>Placement</legend>
            <label className="field">
              <span>Gap</span>
              <input
                type="number"
                min="0"
                step="1"
                value={controls.gap}
                onChange={(event) => setControl("gap", Math.max(0, Number(event.target.value)))}
              />
            </label>
            <label className="field">
              <span>Allowed overlap · {controls.overlapRatio.toFixed(2)}</span>
              <input
                type="range"
                min="0"
                max="0.8"
                step="0.01"
                value={controls.overlapRatio}
                onChange={(event) => setControl("overlapRatio", Number(event.target.value))}
              />
            </label>
            <label className="field">
              <span>Attempts per item</span>
              <input
                type="number"
                min="1"
                step="100"
                value={controls.maxAttemptsPerItem}
                onChange={(event) =>
                  setControl("maxAttemptsPerItem", Math.max(1, Math.round(Number(event.target.value))))
                }
              />
            </label>
          </fieldset>
        </div>
        <div className="avoid-control-header">
          <span>Exclusion zones · {controls.avoidZones.length}</span>
          <button type="button" onClick={addZone}>
            Add zone
          </button>
        </div>
        <div className="avoid-control-list">
          {controls.avoidZones.map((zone, index) => (
            <fieldset className="avoid-controls" key={zone.key}>
              <legend>Zone {index + 1}</legend>
              {(["x", "y", "width", "height"] as const).map((key) => (
                <label className="field" key={key}>
                  <span>{key[0].toUpperCase() + key.slice(1)}</span>
                  <input
                    type="number"
                    min={key === "width" || key === "height" ? 0 : undefined}
                    value={zone[key]}
                    onChange={(event) =>
                      setZone(
                        index,
                        key,
                        Math.max(key === "width" || key === "height" ? 0 : -Infinity, Number(event.target.value)),
                      )
                    }
                  />
                </label>
              ))}
              <button type="button" onClick={() => removeZone(index)}>
                Remove
              </button>
            </fieldset>
          ))}
          {controls.avoidZones.length === 0 && (
            <p className="fine-print">No exclusion zones. Add one to keep part of the canvas clear.</p>
          )}
        </div>
      </details>

      <div className="scatter-reset-row">
        <button type="button" onClick={resetPositions}>
          Reset positions
        </button>
        <button type="button" onClick={resetAll}>
          Reset all
        </button>
      </div>

      <ImageScatter
        key={`${storageKey}:${resetVersion}:${controls.savePositions}`}
        placements={result.placements}
        bounds={bounds}
        draggable={controls.draggable}
        storageKey={controls.savePositions ? storageKey : undefined}
        getItemStyle={(placement, index) => ({
          background: colors[index % colors.length],
          transform: `rotate(${(placement.scale - 0.5) * 10}deg)`,
          zIndex: index + 1,
        })}
        renderItem={(_placement, index) => <span>{String(index + 1).padStart(2, "0")}</span>}
      >
        {controls.avoidZones.map((zone, index) => (
          <div
            className="avoid-zone"
            key={zone.key}
            style={{
              left: `${(zone.x / bounds.width) * 100}%`,
              top: `${(zone.y / bounds.height) * 100}%`,
              width: `${(zone.width / bounds.width) * 100}%`,
              height: `${(zone.height / bounds.height) * 100}%`,
            }}
          >
            Keep clear {index + 1}
          </div>
        ))}
      </ImageScatter>
      <p className="fine-print">
        {result.placements.length} placed · {result.unplaced.length} unplaced
        {controls.draggable
          ? controls.savePositions
            ? " · positions saved in this browser"
            : " · positions kept for this session"
          : " · dragging off"}
      </p>
      <div className="scatter-options-output">
        <span>Current options</span>
        <code>{JSON.stringify({ bounds, items, options }, null, 2)}</code>
      </div>
    </div>
  );
}
