export interface MeshGradientOptions {
  /** Number of radial layers, clamped from two to sixteen. @defaultValue `7` */
  stops?: number;
  /** HSL saturation percentage, clamped from zero to 100. @defaultValue `88` */
  saturation?: number;
  /** Base HSL lightness percentage, clamped from ten to 95. @defaultValue `72` */
  lightness?: number;
  /** Approximate radial spread percentage, clamped from 20 to 90. @defaultValue `55` */
  spread?: number;
}

export interface MeshGradientStop {
  color: string;
  x: number;
  y: number;
  radius: number;
}

export interface MeshGradient {
  backgroundColor: string;
  backgroundImage: string;
  stops: MeshGradientStop[];
}

function hashString(input: string): number {
  let hash = 2166136261;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function seededRandom(seed: number): () => number {
  let state = seed || 1;
  return () => {
    state += 0x6d2b79f5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function bounded(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Generate a deterministic layered radial gradient from any string seed.
 * @remarks Numeric options are rounded or clamped into safe display ranges, so the same seed and options always produce the same CSS.
 * @param seed - Stable string used to seed colours and positions.
 * @param options - Layer count, colour, lightness, and spread controls.
 * @returns A fallback colour, layered CSS image, and structured stops.
 * @example
 * const mesh = seededMeshGradient("carl.fyi", { stops: 7 });
 * element.style.backgroundImage = mesh.backgroundImage;
 */
export function seededMeshGradient(seed: string, options: MeshGradientOptions = {}): MeshGradient {
  const count = bounded(Math.round(options.stops ?? 7), 2, 16);
  const saturation = bounded(options.saturation ?? 88, 0, 100);
  const lightness = bounded(options.lightness ?? 72, 10, 95);
  const spread = bounded(options.spread ?? 55, 20, 90);
  const random = seededRandom(hashString(seed));
  const baseHue = Math.floor(random() * 360);

  const stops = Array.from({ length: count }, (_, index): MeshGradientStop => {
    const direction = index % 2 === 0 ? 1 : -1;
    const hue = Math.round((baseHue + direction * index * 31 + random() * 24 + 360) % 360);
    const stopLightness = bounded(lightness + (random() - 0.5) * 18, 10, 95);
    return {
      color: `hsl(${hue} ${saturation}% ${Math.round(stopLightness)}%)`,
      x: Math.round(random() * 100),
      y: Math.round(random() * 100),
      radius: Math.round(spread + (random() - 0.5) * 20),
    };
  });

  return {
    backgroundColor: stops[0].color,
    backgroundImage: stops
      .map((stop) => `radial-gradient(circle at ${stop.x}% ${stop.y}%, ${stop.color} 0, transparent ${stop.radius}%)`)
      .join(", "),
    stops,
  };
}
