function safeIntegerFrom(value: number | bigint): number {
  if (typeof value === "bigint") {
    if (value > BigInt(Number.MAX_SAFE_INTEGER) || value < BigInt(Number.MIN_SAFE_INTEGER)) {
      throw new RangeError("timestamp exceeds the safe integer range");
    }
    return Number(value);
  }
  if (!Number.isSafeInteger(value)) throw new RangeError("timestamp must be a safe integer");
  return value;
}

/**
 * Convert integer Unix seconds into a JavaScript date.
 *
 * @remarks
 * Number and bigint inputs must fit JavaScript's safe integer range before
 * conversion. The resulting millisecond timestamp must also fit the supported
 * `Date` range. No timezone conversion is performed.
 *
 * @param seconds - Integer seconds since the Unix epoch.
 * @returns A date representing the exact Unix timestamp.
 * @throws `RangeError` when the input is unsafe, non-integral, or outside the supported `Date` range.
 *
 * @example
 * ```ts
 * unixSecondsToDate(1_787_745_600n).toISOString();
 * // => "2026-08-26T12:00:00.000Z"
 * ```
 */
export function unixSecondsToDate(seconds: number | bigint): Date {
  const date = new Date(safeIntegerFrom(seconds) * 1000);
  if (!Number.isFinite(date.getTime())) throw new RangeError("timestamp is outside the supported Date range");
  return date;
}

/**
 * Convert integer Unix milliseconds into a JavaScript date.
 *
 * @remarks
 * Inputs must fit JavaScript's safe integer range and the supported `Date`
 * range. This helper preserves milliseconds and performs no timezone conversion.
 *
 * @param milliseconds - Integer milliseconds since the Unix epoch.
 * @returns A date representing the exact Unix timestamp.
 * @throws `RangeError` when the input is unsafe, non-integral, or outside the supported `Date` range.
 *
 * @example
 * ```ts
 * unixMillisecondsToDate(1_787_745_600_000).toISOString();
 * // => "2026-08-26T12:00:00.000Z"
 * ```
 */
export function unixMillisecondsToDate(milliseconds: number | bigint): Date {
  const date = new Date(safeIntegerFrom(milliseconds));
  if (!Number.isFinite(date.getTime())) throw new RangeError("timestamp is outside the supported Date range");
  return date;
}

/**
 * Convert a valid date or millisecond timestamp to whole Unix seconds.
 *
 * @remarks
 * Fractional seconds are rounded down with `Math.floor`, including for dates
 * before the Unix epoch.
 *
 * @param value - A date or millisecond timestamp.
 * @returns Whole seconds since the Unix epoch.
 * @throws `TypeError` when the date or timestamp is invalid.
 *
 * @example
 * ```ts
 * dateToUnixSeconds(new Date("2026-08-26T12:00:00.000Z"));
 * // => 1787745600
 * ```
 */
export function dateToUnixSeconds(value: Date | number): number {
  const milliseconds = value instanceof Date ? value.getTime() : value;
  if (!Number.isFinite(milliseconds)) throw new TypeError("date must be valid");
  return Math.floor(milliseconds / 1000);
}

/**
 * Parse a UTC date from a `YYMMDD-` or `YYMMDD_` path segment prefix.
 *
 * @remarks
 * The first matching path segment is used. Two-digit years at or above the
 * pivot map to 19xx; lower years map to 20xx. Invalid calendar dates return
 * `null`, and the function does not access the filesystem.
 *
 * @param path - A slash-delimited path or filename to inspect.
 * @param pivotYear - First two-digit year assigned to the 1900s. @defaultValue `70`
 * @returns The parsed midnight UTC date, or `null` when no valid prefix exists.
 *
 * @example
 * ```ts
 * dateFromPrefixedPath("writing/260826-tools.mdx")?.toISOString();
 * // => "2026-08-26T00:00:00.000Z"
 * ```
 */
export function dateFromPrefixedPath(path: string, pivotYear = 70): Date | null {
  const match = /(?:^|\/)(\d{2})(\d{2})(\d{2})[-_]/.exec(path);
  if (!match) return null;
  const shortYear = Number(match[1]);
  const year = shortYear >= pivotYear ? 1900 + shortYear : 2000 + shortYear;
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day ? date : null;
}

/** Options controlling concise date-range formatting. */
export interface DateRangeOptions {
  /** Locale used by `Intl.DateTimeFormat`. @defaultValue `"en"` */
  locale?: string;
  /** Label used when `end` is `null`. @defaultValue `"Present"` */
  presentLabel?: string;
  /** Month-name width. @defaultValue `"short"` */
  month?: "short" | "long";
}

/**
 * Format a month-and-year date range with an optional open end.
 *
 * @remarks
 * String inputs use the JavaScript `Date` parser, then formatting is fixed to
 * UTC. Equal formatted endpoints collapse to one label. A `null` end uses the
 * configured present label; this is formatting, not duration calculation.
 *
 * @param start - Inclusive range start as a date or parseable date string.
 * @param end - Range end, or `null` for an ongoing range.
 * @param options - Locale, present label, and month width.
 * @returns A single month label or two labels separated by an en dash.
 * @throws `TypeError` when either supplied date is invalid.
 * @throws `RangeError` when `Intl` rejects the locale or month option.
 *
 * @example
 * ```ts
 * formatDateRange("2024-01-01", null, { locale: "en-GB" });
 * // => "Jan 2024 – Present"
 * ```
 */
export function formatDateRange(
  start: Date | string,
  end: Date | string | null,
  options: DateRangeOptions = {},
): string {
  const parse = (value: Date | string) => (value instanceof Date ? value : new Date(value));
  const startDate = parse(start);
  const endDate = end ? parse(end) : null;
  if (!Number.isFinite(startDate.getTime()) || (endDate && !Number.isFinite(endDate.getTime())))
    throw new TypeError("date range contains an invalid date");
  const formatter = new Intl.DateTimeFormat(options.locale ?? "en", {
    month: options.month ?? "short",
    year: "numeric",
    timeZone: "UTC",
  });
  const from = formatter.format(startDate);
  const to = endDate ? formatter.format(endDate) : (options.presentLabel ?? "Present");
  return from === to ? from : from + " – " + to;
}
