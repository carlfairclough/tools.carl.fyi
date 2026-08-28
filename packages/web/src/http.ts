export interface PositiveIntegerOptions {
  fallback?: number;
  min?: number;
  max?: number;
}

export function parsePositiveInteger(value: unknown, options: PositiveIntegerOptions = {}): number {
  const min = options.min ?? 1;
  const max = options.max ?? Number.MAX_SAFE_INTEGER;
  const parsed = typeof value === "number" ? value : typeof value === "string" && value.trim() ? Number(value) : Number.NaN;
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

export function parsePagination(page: unknown, limit: unknown, options: { defaultPage?: number; defaultLimit?: number; maxLimit?: number } = {}) {
  const parsedPage = parsePositiveInteger(page, { fallback: options.defaultPage ?? 1 });
  const parsedLimit = parsePositiveInteger(limit, { fallback: options.defaultLimit ?? 20, max: options.maxLimit ?? 100 });
  return { page: parsedPage, limit: parsedLimit, offset: pageToOffset(parsedPage, parsedLimit) };
}
