export interface Size {
  /** Available width in layout units. */
  width: number;
  /** Available height in layout units. */
  height: number;
}

export interface Rect extends Size {
  /** Horizontal coordinate from the left edge. */
  x: number;
  /** Vertical coordinate from the top edge. */
  y: number;
}

export interface ScatterItem {
  /** Stable identifier returned with the placement. */
  id: string;
  /** Optional width-to-height ratio; an automatic ratio is used when omitted. */
  aspectRatio?: number;
}

export interface ScatterPlacement extends Rect {
  id: string;
  scale: number;
}

export interface ScatterLayoutOptions {
  /** Deterministic seed; item identifiers are used when omitted. */
  seed?: string | number;
  /** Minimum clearance between collision rectangles. @defaultValue `8` */
  gap?: number;
  /** Random positions tried before an item is left unplaced. @defaultValue `1500` */
  maxAttemptsPerItem?: number;
  /** Rectangles that placements must avoid. @defaultValue `[]` */
  avoid?: Rect[];
  /** Minimum item width relative to the shortest bound. @defaultValue `0.18` */
  minSizeRatio?: number;
  /** Maximum item width relative to the shortest bound. @defaultValue `0.36` */
  maxSizeRatio?: number;
  /** Fraction inset from each placement during collision tests. @defaultValue `0.18` */
  overlapRatio?: number;
}

export interface ScatterLayoutResult {
  placements: ScatterPlacement[];
  unplaced: string[];
}

function hashSeed(seed: string | number): number {
  if (typeof seed === "number") return seed >>> 0;
  let hash = 2166136261;
  for (let index = 0; index < seed.length; index += 1) {
    hash ^= seed.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function randomFrom(seed: number): () => number {
  let state = seed || 1;
  return () => {
    state += 0x6d2b79f5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function collisionRect(rect: Rect, overlapRatio: number): Rect {
  const ratio = clamp(overlapRatio, 0, 0.8);
  const insetX = (rect.width * ratio) / 2;
  const insetY = (rect.height * ratio) / 2;
  return {
    x: rect.x + insetX,
    y: rect.y + insetY,
    width: Math.max(1, rect.width - insetX * 2),
    height: Math.max(1, rect.height - insetY * 2),
  };
}

export function rectanglesOverlap(left: Rect, right: Rect, gap = 0): boolean {
  return !(
    left.x + left.width + gap <= right.x ||
    right.x + right.width + gap <= left.x ||
    left.y + left.height + gap <= right.y ||
    right.y + right.height + gap <= left.y
  );
}

/** Deterministically place image-like rectangles inside bounds.
 * @remarks Larger generated items are placed first. Items that cannot fit without violating collision and exclusion rules are reported separately.
 * @param items - Stable identifiers and optional aspect ratios to place.
 * @param bounds - Positive width and height of the available canvas.
 * @param options - Seed, sizing, collision, exclusion, and attempt controls.
 * @returns Successful placements plus identifiers that could not be placed.
 * @throws A `RangeError` when either bound is not positive.
 * @example
 * const result = scatterImageLayout(
 *   [{ id: "one", aspectRatio: 1 }, { id: "two", aspectRatio: 1.5 }],
 *   { width: 800, height: 460 },
 *   { seed: "portfolio", gap: 8 },
 * );
 */
export function scatterImageLayout(
  items: readonly ScatterItem[],
  bounds: Size,
  options: ScatterLayoutOptions = {},
): ScatterLayoutResult {
  if (!(bounds.width > 0) || !(bounds.height > 0)) {
    throw new RangeError("bounds must have positive width and height");
  }

  const seed = options.seed ?? items.map((item) => item.id).join("|");
  const random = randomFrom(hashSeed(seed));
  const gap = Math.max(0, options.gap ?? 8);
  const attempts = Math.max(1, Math.round(options.maxAttemptsPerItem ?? 1500));
  const avoid = options.avoid ?? [];
  const overlapRatio = clamp(options.overlapRatio ?? 0.18, 0, 0.8);
  const shortest = Math.min(bounds.width, bounds.height);
  const minRatio = clamp(options.minSizeRatio ?? 0.18, 0.02, 0.9);
  const maxRatio = clamp(options.maxSizeRatio ?? 0.36, minRatio, 1);

  const sized = items
    .map((item) => {
      const scale = random();
      const width = shortest * (minRatio + scale * (maxRatio - minRatio));
      const aspectRatio = item.aspectRatio && item.aspectRatio > 0 ? item.aspectRatio : 0.8 + random() * 0.5;
      return { id: item.id, width, height: width / aspectRatio, scale };
    })
    .sort((left, right) => right.width * right.height - left.width * left.height);

  const placements: ScatterPlacement[] = [];
  const unplaced: string[] = [];

  for (const item of sized) {
    const maxX = bounds.width - item.width;
    const maxY = bounds.height - item.height;
    if (maxX < 0 || maxY < 0) {
      unplaced.push(item.id);
      continue;
    }

    let placed: ScatterPlacement | null = null;
    for (let attempt = 0; attempt < attempts; attempt += 1) {
      const candidate: ScatterPlacement = {
        ...item,
        x: random() * maxX,
        y: random() * maxY,
      };
      const candidateCollision = collisionRect(candidate, overlapRatio);
      const hitsPlaced = placements.some((other) =>
        rectanglesOverlap(candidateCollision, collisionRect(other, overlapRatio), gap),
      );
      const hitsAvoid = avoid.some((rect) => rectanglesOverlap(candidate, rect, gap));
      if (!hitsPlaced && !hitsAvoid) {
        placed = candidate;
        break;
      }
    }
    if (placed) placements.push(placed);
    else unplaced.push(item.id);
  }

  return { placements, unplaced };
}
