export interface UuidOptions {
  /** Required UUID version nibble. */
  version?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  /** Require an RFC 4122/9562 variant nibble. @defaultValue `false` */
  requireRfcVariant?: boolean;
}

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-([0-9a-f])[0-9a-f]{3}-([0-9a-f])[0-9a-f]{3}-[0-9a-f]{12}$/i;

/** Test whether a value is a structurally valid UUID.
 * @remarks Validation can be constrained to a version and the RFC variant while remaining case-insensitive.
 * @param value - Unknown value to test.
 * @param options - Optional version and variant requirements.
 * @returns `true` when the value is a matching UUID string.
 * @example
 * isUuid("550e8400-e29b-41d4-a716-446655440000", { version: 4, requireRfcVariant: true }); // true
 */
export function isUuid(value: unknown, options: UuidOptions = {}): value is string {
  if (typeof value !== "string") return false;
  const match = UUID_PATTERN.exec(value);
  if (!match) return false;
  if (options.version !== undefined && Number(match[1]) !== options.version) return false;
  if (options.requireRfcVariant && !/^[89ab]$/i.test(match[2])) return false;
  return true;
}

/** Validate a UUID and normalise its hexadecimal letters to lowercase.
 * @remarks The UUID structure is preserved; only letter casing changes.
 * @param value - UUID string to validate and normalise.
 * @param options - Optional version and variant requirements.
 * @returns The lowercase UUID.
 * @throws A `TypeError` when the value does not meet the requested constraints.
 * @example
 * const id = normalizeUuid("550E8400-E29B-41D4-A716-446655440000", { version: 4 });
 */
export function normalizeUuid(value: string, options: UuidOptions = {}): string {
  if (!isUuid(value, options)) throw new TypeError("Invalid UUID");
  return value.toLowerCase();
}

/** Validate, deduplicate, and preserve the first-seen order of identifiers. */
export function uniqueValidIdentifiers(
  values: Iterable<unknown>,
  validate: (value: unknown) => value is string = isUuid,
): string[] {
  const result: string[] = [];
  const seen = new Set<string>();
  for (const value of values) {
    if (!validate(value) || seen.has(value)) continue;
    seen.add(value);
    result.push(value);
  }
  return result;
}
