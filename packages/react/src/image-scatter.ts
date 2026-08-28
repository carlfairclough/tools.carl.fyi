"use client";

/* eslint-disable react-hooks/refs -- Node's native TypeScript runner requires createElement instead of JSX; these refs are only passed to React or read inside event handlers. */

import {
  createElement,
  useCallback,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import type { ScatterPlacement, Size } from "@carl.fyi/visual/scatter-layout";

/** A user-defined position for one scatter item, measured in layout units. */
export interface SavedScatterPosition {
  x: number;
  y: number;
}

/** User-defined scatter positions keyed by placement identifier. */
export type SavedScatterPositions = Record<string, SavedScatterPosition>;

/** Props for an interactive rendering of a Visual scatter layout. */
export interface ImageScatterProps {
  /** Placements produced by `scatterImageLayout`. */
  placements: readonly ScatterPlacement[];
  /** The layout bounds used to produce the placements. */
  bounds: Size;
  /** Whether pointer and keyboard repositioning is enabled. @defaultValue `false` */
  draggable?: boolean;
  /** Optional local-storage key used to persist position overrides. */
  storageKey?: string;
  /** Class applied to the scatter container. @defaultValue `"scatter-preview"` */
  className?: string;
  /** Inline styles applied to the scatter container. */
  style?: CSSProperties;
  /** Content rendered underneath the scatter items, such as exclusion zones. */
  children?: ReactNode;
  /** Class applied to every scatter item. @defaultValue `"scatter-item"` */
  itemClassName?: string;
  /** Return additional inline styles for a scatter item. */
  getItemStyle?: (placement: ScatterPlacement, index: number) => CSSProperties;
  /** Render the contents of a scatter item. */
  renderItem?: (placement: ScatterPlacement, index: number) => ReactNode;
  /** Called whenever a pointer or keyboard interaction saves a position. */
  onPositionsSave?: (positions: SavedScatterPositions) => void;
}

const emptyPositions: SavedScatterPositions = Object.freeze({});
const positionCache = new Map<string, { raw: string | null; value: SavedScatterPositions; memoryOnly?: boolean }>();
const positionListeners = new Map<string, Set<() => void>>();

function parsePositions(raw: string | null): SavedScatterPositions {
  if (!raw) return emptyPositions;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return emptyPositions;
    const positions: SavedScatterPositions = {};
    for (const [id, position] of Object.entries(parsed)) {
      if (!position || typeof position !== "object") continue;
      const { x, y } = position as Partial<SavedScatterPosition>;
      if (typeof x === "number" && Number.isFinite(x) && typeof y === "number" && Number.isFinite(y)) {
        positions[id] = { x, y };
      }
    }
    return positions;
  } catch {
    return emptyPositions;
  }
}

function readPositions(storageKey: string): SavedScatterPositions {
  if (!storageKey || typeof window === "undefined") return emptyPositions;
  const cached = positionCache.get(storageKey);
  if (cached?.memoryOnly) return cached.value;
  let raw: string | null;
  try {
    raw = window.localStorage.getItem(storageKey);
  } catch {
    return emptyPositions;
  }
  if (cached?.raw === raw) return cached.value;
  const value = parsePositions(raw);
  positionCache.set(storageKey, { raw, value });
  return value;
}

function writePositions(storageKey: string, positions: SavedScatterPositions) {
  const raw = JSON.stringify(positions);
  let memoryOnly = false;
  try {
    window.localStorage.setItem(storageKey, raw);
  } catch {
    memoryOnly = true;
  }
  positionCache.set(storageKey, { raw, value: positions, memoryOnly });
  positionListeners.get(storageKey)?.forEach((listener) => listener());
}

/** Remove all persisted drag overrides for an `ImageScatter` instance.
 * @param storageKey - The same local-storage key passed to `ImageScatter`.
 */
export function clearSavedScatterPositions(storageKey: string) {
  if (!storageKey || typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(storageKey);
  } catch {
    // Clearing the in-memory value still resets the current page.
  }
  positionCache.set(storageKey, { raw: null, value: emptyPositions });
  positionListeners.get(storageKey)?.forEach((listener) => listener());
}

function subscribeToPositions(storageKey: string, listener: () => void) {
  if (!storageKey || typeof window === "undefined") return () => undefined;
  const listeners = positionListeners.get(storageKey) ?? new Set<() => void>();
  listeners.add(listener);
  positionListeners.set(storageKey, listeners);
  const handleStorage = (event: StorageEvent) => {
    if (event.storageArea === window.localStorage && event.key === storageKey) {
      positionCache.delete(storageKey);
      listener();
    }
  };
  window.addEventListener("storage", handleStorage);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) positionListeners.delete(storageKey);
    window.removeEventListener("storage", handleStorage);
  };
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

type ActiveDrag = {
  id: string;
  pointerId: number;
  offsetX: number;
  offsetY: number;
};

/** Render placements from `scatterImageLayout` with optional pointer and keyboard repositioning.
 * @remarks Container and item positioning is supplied inline. Use `style`, `className`, `itemClassName`, and `getItemStyle` for presentation. Position overrides remain in component state unless `storageKey` is provided.
 * @param props - Scatter placements, their bounds, rendering callbacks, and interaction options.
 * @returns An interactive scatter container.
 * @example
 * const result = scatterImageLayout(items, { width: 800, height: 460 });
 * return <ImageScatter placements={result.placements} bounds={{ width: 800, height: 460 }} renderItem={({ id }) => <img src={`/images/${id}.jpg`} alt="" />} />;
 */
export function ImageScatter({
  placements,
  bounds,
  draggable = false,
  storageKey,
  className = "scatter-preview",
  style,
  children,
  itemClassName = "scatter-item",
  getItemStyle,
  renderItem,
  onPositionsSave,
}: ImageScatterProps): ReactElement {
  const containerRef = useRef<HTMLDivElement>(null);
  const [sessionPositions, setSessionPositions] = useState<SavedScatterPositions>(emptyPositions);
  const [activeDrag, setActiveDrag] = useState<ActiveDrag | null>(null);
  const [draftPosition, setDraftPosition] = useState<(SavedScatterPosition & { id: string }) | null>(null);
  const dragRef = useRef<ActiveDrag | null>(null);
  const draftRef = useRef<(SavedScatterPosition & { id: string }) | null>(null);

  const subscribe = useCallback(
    (listener: () => void) => subscribeToPositions(storageKey ?? "", listener),
    [storageKey],
  );
  const getSnapshot = useCallback(() => readPositions(storageKey ?? ""), [storageKey]);
  const storedPositions = useSyncExternalStore(subscribe, getSnapshot, () => emptyPositions);
  const savedPositions = storageKey ? storedPositions : sessionPositions;

  function resolvedPosition(placement: ScatterPlacement): SavedScatterPosition {
    const position = draftPosition?.id === placement.id ? draftPosition : savedPositions[placement.id];
    return {
      x: clamp(position?.x ?? placement.x, 0, Math.max(0, bounds.width - placement.width)),
      y: clamp(position?.y ?? placement.y, 0, Math.max(0, bounds.height - placement.height)),
    };
  }

  function pointInBounds(event: ReactPointerEvent) {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return null;
    return {
      x: ((event.clientX - rect.left) / rect.width) * bounds.width,
      y: ((event.clientY - rect.top) / rect.height) * bounds.height,
    };
  }

  function savePosition(id: string, position: SavedScatterPosition) {
    const current = storageKey ? readPositions(storageKey) : sessionPositions;
    const next = { ...current, [id]: position };
    if (storageKey) writePositions(storageKey, next);
    else setSessionPositions(next);
    onPositionsSave?.(next);
  }

  function startDrag(event: ReactPointerEvent<HTMLDivElement>, placement: ScatterPlacement) {
    if (!draggable || event.button !== 0) return;
    const point = pointInBounds(event);
    if (!point) return;
    event.preventDefault();
    const position = resolvedPosition(placement);
    const drag = {
      id: placement.id,
      pointerId: event.pointerId,
      offsetX: point.x - position.x,
      offsetY: point.y - position.y,
    };
    dragRef.current = drag;
    setActiveDrag(drag);
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function moveDrag(event: ReactPointerEvent<HTMLDivElement>, placement: ScatterPlacement) {
    const drag = dragRef.current;
    if (!drag || drag.id !== placement.id || drag.pointerId !== event.pointerId) return;
    const point = pointInBounds(event);
    if (!point) return;
    const next = {
      id: placement.id,
      x: clamp(point.x - drag.offsetX, 0, Math.max(0, bounds.width - placement.width)),
      y: clamp(point.y - drag.offsetY, 0, Math.max(0, bounds.height - placement.height)),
    };
    draftRef.current = next;
    setDraftPosition(next);
  }

  function finishDrag(event: ReactPointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const finalPosition = draftRef.current;
    if (finalPosition?.id === drag.id) savePosition(drag.id, finalPosition);
    dragRef.current = null;
    draftRef.current = null;
    setActiveDrag(null);
    setDraftPosition(null);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }

  function moveWithKeyboard(event: React.KeyboardEvent<HTMLDivElement>, placement: ScatterPlacement) {
    if (!draggable || !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;
    event.preventDefault();
    const step = event.shiftKey ? 10 : 1;
    const current = resolvedPosition(placement);
    const next = {
      x: clamp(
        current.x + (event.key === "ArrowLeft" ? -step : event.key === "ArrowRight" ? step : 0),
        0,
        Math.max(0, bounds.width - placement.width),
      ),
      y: clamp(
        current.y + (event.key === "ArrowUp" ? -step : event.key === "ArrowDown" ? step : 0),
        0,
        Math.max(0, bounds.height - placement.height),
      ),
    };
    savePosition(placement.id, next);
  }

  return createElement(
    "div",
    {
      ref: containerRef,
      className,
      "data-draggable": draggable || undefined,
      style: { position: "relative", overflow: "hidden", aspectRatio: `${bounds.width} / ${bounds.height}`, ...style },
    },
    children,
    placements.map((placement, index) => {
      const position = resolvedPosition(placement);
      const isDragging = activeDrag?.id === placement.id;
      return createElement(
        "div",
        {
          className: `${itemClassName}${isDragging ? " is-dragging" : ""}`,
          key: placement.id,
          role: draggable ? "button" : undefined,
          tabIndex: draggable ? 0 : undefined,
          "aria-label": draggable ? `Move ${placement.id}` : undefined,
          title: draggable ? "Drag to move; use arrow keys for precise positioning" : undefined,
          onKeyDown: (event: React.KeyboardEvent<HTMLDivElement>) => moveWithKeyboard(event, placement),
          onPointerDown: (event: ReactPointerEvent<HTMLDivElement>) => startDrag(event, placement),
          onPointerMove: (event: ReactPointerEvent<HTMLDivElement>) => moveDrag(event, placement),
          onPointerUp: finishDrag,
          onPointerCancel: finishDrag,
          onLostPointerCapture: finishDrag,
          style: {
            ...getItemStyle?.(placement, index),
            position: "absolute",
            left: `${(position.x / bounds.width) * 100}%`,
            top: `${(position.y / bounds.height) * 100}%`,
            width: `${(placement.width / bounds.width) * 100}%`,
            height: `${(placement.height / bounds.height) * 100}%`,
          },
        },
        renderItem?.(placement, index),
      );
    }),
  );
}
