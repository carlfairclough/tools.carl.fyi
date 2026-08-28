/** A top-level JSON value supported by the extraction helpers. */
export type JsonContainer = Record<string, unknown> | unknown[];

function escapeLineBreaksInsideStrings(source: string): string {
  let result = "";
  let inString = false;
  let escaped = false;

  for (const character of source) {
    if (inString && character === "\n") {
      result += escaped ? "\\\\n" : "\\n";
      escaped = false;
      continue;
    }
    if (inString && character === "\r") {
      result += escaped ? "\\\\r" : "\\r";
      escaped = false;
      continue;
    }

    result += character;
    if (escaped) {
      escaped = false;
      continue;
    }
    if (inString && character === "\\") {
      escaped = true;
      continue;
    }
    if (character === '"') inString = !inString;
  }

  return result;
}

/**
 * Return the first balanced top-level JSON object or array embedded in text.
 *
 * @remarks
 * Scans from left to right, tracks nested objects and arrays, and ignores
 * structural characters inside quoted strings. A balanced candidate is returned
 * verbatim and may still be invalid JSON; use {@link parseJsonFromText} when
 * parsing is required.
 *
 * @param text - The surrounding text to scan.
 * @returns The first balanced object or array substring, or `null`.
 *
 * @example
 * ```ts
 * extractJsonFromText('Result: {"ok":true} done');
 * // => '{"ok":true}'
 * ```
 */
export function extractJsonFromText(text: string): string | null {
  for (let start = 0; start < text.length; start += 1) {
    const opener = text[start];
    if (opener !== "{" && opener !== "[") continue;

    const stack: string[] = [opener];
    let inString = false;
    let escaped = false;

    for (let index = start + 1; index < text.length; index += 1) {
      const char = text[index];
      if (escaped) {
        escaped = false;
        continue;
      }
      if (inString && char === "\\") {
        escaped = true;
        continue;
      }
      if (char === '"') {
        inString = !inString;
        continue;
      }
      if (inString) continue;

      if (char === "{" || char === "[") {
        stack.push(char);
        continue;
      }
      if (char !== "}" && char !== "]") continue;

      const expected = char === "}" ? "{" : "[";
      if (stack.at(-1) !== expected) break;
      stack.pop();
      if (stack.length === 0) return text.slice(start, index + 1);
    }
  }
  return null;
}

/**
 * Parse the first embedded JSON object or array.
 *
 * @remarks
 * Parses the first balanced candidate and makes one compatibility retry for
 * literal line breaks inside strings. The generic type is a TypeScript assertion
 * only; this function does not validate the parsed object against a schema.
 *
 * @param text - The surrounding text containing an object or array.
 * @returns The parsed object or array cast to `T`, or `null` on failure.
 *
 * @example
 * ```ts
 * parseJsonFromText<{ ok: boolean }>('Result: {"ok":true}');
 * // => { ok: true }
 * ```
 */
export function parseJsonFromText<T extends JsonContainer = JsonContainer>(text: string): T | null {
  const extracted = extractJsonFromText(text);
  if (extracted === null) return null;
  try {
    const parsed: unknown = JSON.parse(extracted);
    return parsed !== null && typeof parsed === "object" ? (parsed as T) : null;
  } catch {
    try {
      const parsed: unknown = JSON.parse(escapeLineBreaksInsideStrings(extracted));
      return parsed !== null && typeof parsed === "object" ? (parsed as T) : null;
    } catch {
      return null;
    }
  }
}
