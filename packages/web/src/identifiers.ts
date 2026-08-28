export interface UuidOptions {
  version?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  requireRfcVariant?: boolean;
}

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-([0-9a-f])[0-9a-f]{3}-([0-9a-f])[0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isUuid(value: unknown, options: UuidOptions = {}): value is string {
  if (typeof value !== "string") return false;
  const match = UUID_PATTERN.exec(value);
  if (!match) return false;
  if (options.version !== undefined && Number(match[1]) !== options.version) return false;
  if (options.requireRfcVariant && !/^[89ab]$/i.test(match[2])) return false;
  return true;
}

export function normalizeUuid(value: string, options: UuidOptions = {}): string {
  if (!isUuid(value, options)) throw new TypeError("Invalid UUID");
  return value.toLowerCase();
}

/** Validate, deduplicate, and preserve the first-seen order of identifiers. */
export function uniqueValidIdentifiers(values: Iterable<unknown>, validate: (value: unknown) => value is string = isUuid): string[] {
  const result: string[] = [];
  const seen = new Set<string>();
  for (const value of values) {
    if (!validate(value) || seen.has(value)) continue;
    seen.add(value);
    result.push(value);
  }
  return result;
}
