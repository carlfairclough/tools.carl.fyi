export interface Base64Info {
  data: string;
  mediaType: string | null;
  urlSafe: boolean;
  byteLength: number;
}

export function inspectBase64(input: string): Base64Info {
  let value = input.trim();
  let mediaType: string | null = null;
  const dataUrl = /^data:([^;,]*)(?:;[^,]*)*;base64,([\s\S]*)$/i.exec(value);
  if (value.startsWith("data:")) {
    if (!dataUrl) throw new TypeError("Data URL must contain Base64 data");
    mediaType = dataUrl[1] || null;
    value = dataUrl[2];
  }
  value = value.replace(/\s+/g, "");
  const urlSafe = /[-_]/.test(value);
  if (!value || !/^[A-Za-z0-9+/_-]*={0,2}$/.test(value) || /=[^=]/.test(value)) {
    throw new TypeError("Invalid Base64 input");
  }
  const padding = value.endsWith("==") ? 2 : value.endsWith("=") ? 1 : 0;
  const unpaddedLength = value.length - padding;
  if (unpaddedLength % 4 === 1 || (padding > 0 && value.length % 4 !== 0)) {
    throw new TypeError("Invalid Base64 length");
  }
  return { data: value, mediaType, urlSafe, byteLength: Math.floor(unpaddedLength * 6 / 8) };
}

export function base64ByteLength(input: string): number {
  return inspectBase64(input).byteLength;
}
