export type Rgb = readonly [number, number, number];

function concatBytes(parts: readonly Uint8Array[]): Uint8Array {
  const result = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
  let offset = 0;
  for (const part of parts) { result.set(part, offset); offset += part.length; }
  return result;
}

export function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit += 1) crc = crc & 1 ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1;
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function uint32(value: number): Uint8Array {
  return new Uint8Array([(value >>> 24) & 255, (value >>> 16) & 255, (value >>> 8) & 255, value & 255]);
}

function pngChunk(type: string, data: Uint8Array): Uint8Array {
  const name = new TextEncoder().encode(type);
  const body = concatBytes([name, data]);
  return concatBytes([uint32(data.length), body, uint32(crc32(body))]);
}

function zlibStore(data: Uint8Array): Uint8Array {
  const blocks: Uint8Array[] = [new Uint8Array([0x78, 0x01])];
  for (let offset = 0; offset < data.length;) {
    const length = Math.min(65535, data.length - offset);
    const final = offset + length === data.length ? 1 : 0;
    blocks.push(new Uint8Array([final, length & 255, length >>> 8, (~length) & 255, ((~length) >>> 8) & 255]));
    blocks.push(data.subarray(offset, offset + length));
    offset += length;
  }
  let a = 1;
  let b = 0;
  for (const byte of data) { a = (a + byte) % 65521; b = (b + a) % 65521; }
  blocks.push(uint32((b << 16) | a));
  return concatBytes(blocks);
}

export function encodePngRgba(width: number, height: number, rgba: Uint8Array): Uint8Array {
  if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1) throw new RangeError("width and height must be positive integers");
  if (rgba.length !== width * height * 4) throw new RangeError("RGBA byte length does not match the dimensions");
  const raw = new Uint8Array(height * (width * 4 + 1));
  for (let row = 0; row < height; row += 1) raw.set(rgba.subarray(row * width * 4, (row + 1) * width * 4), row * (width * 4 + 1) + 1);
  const header = new Uint8Array(13);
  header.set(uint32(width), 0);
  header.set(uint32(height), 4);
  header.set([8, 6, 0, 0, 0], 8);
  return concatBytes([new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]), pngChunk("IHDR", header), pngChunk("IDAT", zlibStore(raw)), pngChunk("IEND", new Uint8Array())]);
}

function parseHex(value: string): Rgb {
  const match = /^#?([0-9a-f]{6})$/i.exec(value);
  if (!match) throw new TypeError("colours must be six-digit hex values");
  return [Number.parseInt(match[1].slice(0, 2), 16), Number.parseInt(match[1].slice(2, 4), 16), Number.parseInt(match[1].slice(4, 6), 16)];
}

/** Create a dependency-free terminal-style RGBA icon and PNG.
 * @remarks Colours must be six-digit hexadecimal strings. The generated PNG uses deterministic uncompressed DEFLATE blocks.
 * @param options - Pixel size and three icon colours.
 * @returns Dimensions together with raw RGBA pixels and encoded PNG bytes.
 * @throws A `RangeError` for sizes outside 16 to 1024, or a `TypeError` for invalid colours.
 * @example
 * const icon = createTerminalIcon({ size: 128, accent: "#d9ff43" });
 * const src = pngDataUrl(icon.png);
 */
export function createTerminalIcon(options: {
  /** Square icon size in pixels. @defaultValue `128` */
  size?: number;
  /** Canvas colour as six-digit hex. @defaultValue `"#15151f"` */
  background?: string;
  /** Rounded tile colour as six-digit hex. @defaultValue `"#1c1c2a"` */
  tile?: string;
  /** Terminal glyph colour as six-digit hex. @defaultValue `"#7c5cff"` */
  accent?: string;
} = {}): { width: number; height: number; rgba: Uint8Array; png: Uint8Array } {
  const size = options.size ?? 128;
  if (!Number.isInteger(size) || size < 16 || size > 1024) throw new RangeError("size must be between 16 and 1024");
  const background = parseHex(options.background ?? "#15151f");
  const tile = parseHex(options.tile ?? "#1c1c2a");
  const accent = parseHex(options.accent ?? "#7c5cff");
  const rgba = new Uint8Array(size * size * 4);
  const set = (x: number, y: number, color: Rgb) => { const offset = (y * size + x) * 4; rgba.set([...color, 255], offset); };
  const distance = (px: number, py: number, ax: number, ay: number, bx: number, by: number) => {
    const dx = bx - ax; const dy = by - ay;
    const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
  };
  const inset = size * 0.07;
  const radius = size * 0.19;
  for (let y = 0; y < size; y += 1) for (let x = 0; x < size; x += 1) {
    set(x, y, background);
    const rx = Math.min(x - inset, size - inset - 1 - x);
    const ry = Math.min(y - inset, size - inset - 1 - y);
    const inside = rx >= 0 && ry >= 0 && (rx >= radius || ry >= radius || (radius - rx) ** 2 + (radius - ry) ** 2 <= radius ** 2);
    if (!inside) continue;
    set(x, y, tile);
    const stroke = size * 0.055;
    const glyph = Math.min(distance(x, y, size * 0.35, size * 0.3, size * 0.59, size * 0.5), distance(x, y, size * 0.59, size * 0.5, size * 0.35, size * 0.7), distance(x, y, size * 0.57, size * 0.72, size * 0.83, size * 0.72));
    if (glyph <= stroke) set(x, y, accent);
  }
  return { width: size, height: size, rgba, png: encodePngRgba(size, size, rgba) };
}

/** Encode PNG bytes as a browser-ready data URL.
 * @remarks Bytes are converted in chunks to avoid overflowing the argument limit of `String.fromCharCode`.
 * @param png - Complete PNG byte sequence.
 * @returns A `data:image/png;base64` URL.
 * @example
 * const icon = createTerminalIcon();
 * document.querySelector("img")!.src = pngDataUrl(icon.png);
 */
export function pngDataUrl(png: Uint8Array): string {
  let binary = "";
  for (let offset = 0; offset < png.length; offset += 8192) binary += String.fromCharCode(...png.subarray(offset, offset + 8192));
  return "data:image/png;base64," + btoa(binary);
}
