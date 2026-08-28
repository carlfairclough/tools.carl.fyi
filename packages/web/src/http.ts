export interface PositiveIntegerOptions {
  fallback?: number;
  min?: number;
  max?: number;
}

export function parsePositiveInteger(value: unknown, options: PositiveIntegerOptions = {}): number {
  const min = options.min ?? 1;
  const max = options.max ?? Number.MAX_SAFE_INTEGER;
  const parsed =
    typeof value === "number" ? value : typeof value === "string" && value.trim() ? Number(value) : Number.NaN;
  if (Number.isSafeInteger(parsed) && parsed >= min && parsed <= max) return parsed;
  if (options.fallback !== undefined) return options.fallback;
  throw new RangeError("Expected an integer between " + min + " and " + max);
}

export function parseBooleanString(value: unknown, fallback = false): boolean {
  if (typeof value === "boolean") return value;
  if (typeof value !== "string") return fallback;
  const normalised = value.trim().toLowerCase();
  if (normalised === "true" || normalised === "1") return true;
  if (normalised === "false" || normalised === "0") return false;
  return fallback;
}

export function pageToOffset(page: number, limit: number): number {
  if (!Number.isSafeInteger(page) || page < 1) throw new RangeError("page must be a positive integer");
  if (!Number.isSafeInteger(limit) || limit < 1) throw new RangeError("limit must be a positive integer");
  const offset = (page - 1) * limit;
  if (!Number.isSafeInteger(offset)) throw new RangeError("pagination offset exceeds the safe integer range");
  return offset;
}

/** Parse page and limit query values and calculate their zero-based offset.
 * @remarks Invalid values fall back to configured defaults. A supplied limit above `maxLimit` also falls back rather than being clamped.
 * @param page - Candidate one-based page number.
 * @param limit - Candidate positive page size.
 * @param options - Pagination defaults and maximum page size.
 * @returns Normalised `page`, `limit`, and calculated `offset` values.
 * @throws A `RangeError` if configured defaults are invalid or the offset exceeds the safe integer range.
 * @example
 * const pagination = parsePagination("3", "25", { maxLimit: 100 });
 * // { page: 3, limit: 25, offset: 50 }
 */
export function parsePagination(
  page: unknown,
  limit: unknown,
  options: {
    /** Fallback when `page` is invalid. @defaultValue `1` */
    defaultPage?: number;
    /** Fallback when `limit` is invalid. @defaultValue `20` */
    defaultLimit?: number;
    /** Largest accepted limit. @defaultValue `100` */
    maxLimit?: number;
  } = {},
) {
  const parsedPage = parsePositiveInteger(page, { fallback: options.defaultPage ?? 1 });
  const parsedLimit = parsePositiveInteger(limit, {
    fallback: options.defaultLimit ?? 20,
    max: options.maxLimit ?? 100,
  });
  return { page: parsedPage, limit: parsedLimit, offset: pageToOffset(parsedPage, parsedLimit) };
}
