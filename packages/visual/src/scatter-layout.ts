export interface Size {
  width: number;
  height: number;
}

export interface Rect extends Size {
  x: number;
  y: number;
}

export interface ScatterItem {
  id: string;
  aspectRatio?: number;
}

export interface ScatterPlacement extends Rect {
  id: string;
  scale: number;
}

export interface ScatterLayoutOptions {
  seed?: string | number;
  gap?: number;
  maxAttemptsPerItem?: number;
  avoid?: Rect[];
  minSizeRatio?: number;
  maxSizeRatio?: number;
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

/** Deterministically place image-like rectangles inside bounds. */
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

  const sized = items.map((item) => {
    const scale = random();
    const width = shortest * (minRatio + scale * (maxRatio - minRatio));
    const aspectRatio = item.aspectRatio && item.aspectRatio > 0 ? item.aspectRatio : 0.8 + random() * 0.5;
    return { id: item.id, width, height: width / aspectRatio, scale };
  }).sort((left, right) => right.width * right.height - left.width * left.height);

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
        rectanglesOverlap(candidateCollision, collisionRect(other, overlapRatio), gap));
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
