/** Options controlling compact number formatting. */
export interface CompactNumberOptions {
  /** Locale used by `Intl.NumberFormat`. Defaults to the runtime locale. */
  locale?: string;
  /** Maximum digits after the decimal point. @defaultValue one below 10 K/M/B/T, otherwise zero */
  maximumFractionDigits?: number;
}

/**
 * Format a finite number with compact K, M, B, or T units.
 *
 * @remarks
 * Values are scaled in powers of 1,000, with promotion beginning at `999.5` so
 * rounding does not produce results such as `1000K`. Values beyond trillions
 * remain expressed in trillions. Locale behaviour is provided by `Intl`.
 *
 * @param value - The finite number to format.
 * @param options - Locale and fractional-digit behaviour.
 * @returns A localized number followed by its compact unit when applicable.
 * @throws `TypeError` when `value` is not finite.
 * @throws `RangeError` when `Intl` rejects the locale or digit bound.
 *
 * @example
 * ```ts
 * compactNumber(1_250_000, { locale: "en-US" });
 * // => "1.3M"
 * ```
 */
export function compactNumber(value: number, options: CompactNumberOptions = {}): string {
  if (!Number.isFinite(value)) throw new TypeError("value must be finite");
  const units = ["", "K", "M", "B", "T"] as const;
  let magnitude = Math.abs(value);
  let unit = 0;
  while (magnitude >= 999.5 && unit < units.length - 1) {
    magnitude /= 1000;
    unit += 1;
  }
  const scaled = Math.sign(value) * magnitude;
  const maximumFractionDigits = options.maximumFractionDigits ?? (magnitude < 10 && unit > 0 ? 1 : 0);
  return `${new Intl.NumberFormat(options.locale, { maximumFractionDigits }).format(scaled)}${units[unit]}`;
}

/** Options controlling localized currency formatting. */
export interface CurrencyOptions {
  /** ISO 4217 currency code. @defaultValue `"USD"` */
  currency?: string;
  /** Locale used by `Intl.NumberFormat`. @defaultValue `"en-US"` */
  locale?: string;
  /** Maximum fractional digits. @defaultValue six below 0.01, otherwise two */
  maximumFractionDigits?: number;
  /** Minimum fractional digits. @defaultValue `0` */
  minimumFractionDigits?: number;
}

/**
 * Format a finite monetary value for a locale and currency.
 *
 * @remarks
 * Very small non-zero values retain up to six fractional digits by default;
 * other values retain up to two. Currency codes and digit bounds are validated
 * by the host `Intl.NumberFormat` implementation.
 *
 * @param value - The finite monetary amount to format.
 * @param options - Currency, locale, and fractional-digit behaviour.
 * @returns A localized currency string.
 * @throws `TypeError` when `value` is not finite.
 * @throws `RangeError` when `Intl` rejects the currency or digit bounds.
 *
 * @example
 * ```ts
 * formatCurrency(12.5, { currency: "GBP", locale: "en-GB" });
 * // => "£12.5"
 * ```
 */
export function formatCurrency(value: number, options: CurrencyOptions = {}): string {
  if (!Number.isFinite(value)) throw new TypeError("value must be finite");
  const absolute = Math.abs(value);
  const maximumFractionDigits = options.maximumFractionDigits ?? (absolute > 0 && absolute < 0.01 ? 6 : 2);
  return new Intl.NumberFormat(options.locale ?? "en-US", {
    style: "currency",
    currency: options.currency ?? "USD",
    maximumFractionDigits,
    minimumFractionDigits: options.minimumFractionDigits ?? 0,
  }).format(value);
}

/** Options controlling byte-size formatting. */
export interface ByteFormatOptions {
  /** Decimal or binary unit base. @defaultValue `1024` */
  base?: 1000 | 1024;
  /** Maximum fractional digits. @defaultValue zero for bytes, otherwise one */
  maximumFractionDigits?: number;
  /** Locale used by `Intl.NumberFormat`. Defaults to the runtime locale. */
  locale?: string;
}

/**
 * Format a non-negative byte count using decimal or binary units.
 *
 * @remarks
 * Base 1,024 emits IEC units such as `KiB`; base 1,000 emits SI-style units
 * such as `kB`. Values beyond the available units remain expressed in terabytes.
 * This formats a count and does not inspect a file.
 *
 * @param bytes - The non-negative finite byte count.
 * @param options - Unit base, locale, and fractional-digit behaviour.
 * @returns A localized value and byte unit separated by a space.
 * @throws `RangeError` when `bytes` is negative or not finite.
 * @throws `RangeError` when `Intl` rejects the locale or digit bound.
 *
 * @example
 * ```ts
 * formatBytes(1536);
 * // => "1.5 KiB"
 * ```
 */
export function formatBytes(bytes: number, options: ByteFormatOptions = {}): string {
  if (!Number.isFinite(bytes) || bytes < 0) throw new RangeError("bytes must be a non-negative finite number");
  const base = options.base ?? 1024;
  const units = base === 1024 ? ["B", "KiB", "MiB", "GiB", "TiB"] : ["B", "kB", "MB", "GB", "TB"];
  let value = bytes;
  let unit = 0;
  while (value >= base && unit < units.length - 1) {
    value /= base;
    unit += 1;
  }
  const formatted = new Intl.NumberFormat(options.locale, {
    maximumFractionDigits: options.maximumFractionDigits ?? (unit === 0 ? 0 : 1),
  }).format(value);
  return `${formatted} ${units[unit]}`;
}

/** Options controlling elapsed-duration formatting. */
export interface DurationOptions {
  /** Clock or compact unit output. @defaultValue `"clock"` */
  style?: "clock" | "short";
  /** Append a three-digit millisecond fraction in clock style. @defaultValue `false` */
  includeMilliseconds?: boolean;
  /** Convert complete seven-day spans into weeks. @defaultValue `true` */
  showWeeks?: boolean;
  /** Convert complete 365-day spans into fixed elapsed years. @defaultValue `true` */
  showYears?: boolean;
}

/**
 * Format a non-negative duration from milliseconds.
 *
 * @remarks
 * Clock output includes years, weeks, and days when necessary and can retain
 * the millisecond remainder. A year is a fixed 365-day elapsed-time unit, not
 * a calendar year; a week is exactly seven days. Short output emits at most
 * the two largest non-zero units and intentionally ignores
 * `includeMilliseconds`. Set `showWeeks` or `showYears` to `false` to retain
 * those spans in the next smaller enabled day-based unit.
 *
 * @param milliseconds - The non-negative finite elapsed duration.
 * @param options - Output style and millisecond visibility.
 * @returns A clock string or a compact two-unit duration.
 * @throws `RangeError` when `milliseconds` is negative or not finite.
 *
 * @example
 * ```ts
 * formatDuration(33_019_506_250, { includeMilliseconds: true });
 * // => "1y 2w 3d 04:05:06.250"
 * ```
 */
export function formatDuration(milliseconds: number, options: DurationOptions = {}): string {
  if (!Number.isFinite(milliseconds) || milliseconds < 0)
    throw new RangeError("milliseconds must be non-negative and finite");
  const style = options.style ?? "clock";
  const wholeSeconds = Math.floor(milliseconds / 1000);
  const totalDays = Math.floor(wholeSeconds / 86400);
  const showYears = options.showYears ?? true;
  const showWeeks = options.showWeeks ?? true;
  const years = showYears ? Math.floor(totalDays / 365) : 0;
  const daysAfterYears = showYears ? totalDays % 365 : totalDays;
  const weeks = showWeeks ? Math.floor(daysAfterYears / 7) : 0;
  const days = showWeeks ? daysAfterYears % 7 : daysAfterYears;
  const hours = Math.floor((wholeSeconds % 86400) / 3600);
  const minutes = Math.floor((wholeSeconds % 3600) / 60);
  const seconds = wholeSeconds % 60;
  if (style === "short") {
    return (
      [
        [years, "y"],
        [weeks, "w"],
        [days, "d"],
        [hours, "h"],
        [minutes, "m"],
        [seconds, "s"],
      ]
        .filter(([value]) => Number(value) > 0)
        .slice(0, 2)
        .map(([value, unit]) => `${value}${unit}`)
        .join(" ") || "0s"
    );
  }
  const elapsedDate = [years ? `${years}y` : "", weeks ? `${weeks}w` : "", days ? `${days}d` : ""]
    .filter(Boolean)
    .join(" ");
  const prefix = elapsedDate ? `${elapsedDate} ` : "";
  const hasElapsedDate = years > 0 || weeks > 0 || days > 0;
  const clock = `${hasElapsedDate || hours ? String(hours).padStart(2, "0") + ":" : ""}${String(minutes).padStart(hasElapsedDate || hours ? 2 : 1, "0")}:${String(seconds).padStart(2, "0")}`;
  const fraction = options.includeMilliseconds ? `.${String(Math.floor(milliseconds % 1000)).padStart(3, "0")}` : "";
  return `${prefix}${clock}${fraction}`;
}

/** Options controlling relative-time formatting. */
export interface TimeAgoOptions {
  /** Reference clock as a date or millisecond timestamp. @defaultValue `Date.now()` */
  now?: Date | number;
  /** Locale used by `Intl.RelativeTimeFormat`. Defaults to the runtime locale. */
  locale?: string;
  /** Whether terms such as “yesterday” may replace numeric output. @defaultValue `"auto"` */
  numeric?: Intl.RelativeTimeFormatNumeric;
}

const relativeTimeUnits: Array<[Intl.RelativeTimeFormatUnit, number]> = [
  ["year", 31536000],
  ["month", 2592000],
  ["week", 604800],
  ["day", 86400],
  ["hour", 3600],
  ["minute", 60],
  ["second", 1],
];

function splitRelativeTemplate(parts: Intl.RelativeTimeFormatPart[]): [string, string] {
  const marker = "\u0000";
  let foundNumber = false;
  const template = parts
    .map((part) => {
      if (part.type === "literal") return part.value;
      if (foundNumber) return "";
      foundNumber = true;
      return marker;
    })
    .join("");
  const [before = "", after = ""] = template.split(marker);
  return [before, after];
}

function commonPrefix(left: string, right: string): string {
  let length = 0;
  while (length < left.length && left[length] === right[length]) length += 1;
  return left.slice(0, length);
}

function commonSuffix(left: string, right: string): string {
  let length = 0;
  while (length < left.length && length < right.length && left.at(-length - 1) === right.at(-length - 1)) length += 1;
  return length ? left.slice(-length) : "";
}

function formatCompoundRelativeTime(
  locale: string | undefined,
  direction: -1 | 1,
  primary: [Intl.RelativeTimeFormatUnit, number],
  secondary: [Intl.RelativeTimeFormatUnit, number],
): string {
  const formatter = new Intl.RelativeTimeFormat(locale, { numeric: "always" });
  const future = splitRelativeTemplate(formatter.formatToParts(primary[1], primary[0]));
  const past = splitRelativeTemplate(formatter.formatToParts(-primary[1], primary[0]));
  const selected = direction === 1 ? future : past;
  const sharedBefore = commonSuffix(future[0], past[0]);
  const sharedAfter = commonPrefix(future[1], past[1]);
  const prefix = selected[0].slice(0, selected[0].length - sharedBefore.length);
  const suffix = selected[1].slice(sharedAfter.length);
  const duration = new Intl.ListFormat(locale, { style: "short", type: "unit" }).format([
    new Intl.NumberFormat(locale, { style: "unit", unit: primary[0], unitDisplay: "short" }).format(primary[1]),
    new Intl.NumberFormat(locale, { style: "unit", unit: secondary[0], unitDisplay: "short" }).format(secondary[1]),
  ]);
  return `${prefix}${duration}${suffix}`;
}

/**
 * Describe a date relative to an injectable reference clock.
 *
 * @remarks
 * The largest applicable unit from years through seconds is selected using
 * fixed unit lengths. While there is one complete leading unit, a completed
 * remainder is included (for example, 90 minutes becomes 1 hr, 30 min). From
 * two leading units onward, the value is truncated (2 hr, 15 min becomes 2
 * hours). Inject `now` for deterministic output; this is a human-readable
 * approximation, not calendar math.
 *
 * @param value - The target date or millisecond timestamp.
 * @param options - Reference clock, locale, and numeric wording.
 * @returns A localized relative-time phrase.
 * @throws `TypeError` when the target or reference date is invalid.
 * @throws `RangeError` when `Intl` rejects the locale or numeric option.
 *
 * @example
 * ```ts
 * formatTimeAgo(Date.UTC(2026, 7, 25), { now: Date.UTC(2026, 7, 26), locale: "en" });
 * // => "yesterday"
 * ```
 */
export function formatTimeAgo(value: Date | number, options: TimeAgoOptions = {}): string {
  const timestamp = value instanceof Date ? value.getTime() : value;
  const now = options.now instanceof Date ? options.now.getTime() : (options.now ?? Date.now());
  if (!Number.isFinite(timestamp) || !Number.isFinite(now)) throw new TypeError("dates must be valid");
  const seconds = (timestamp - now) / 1000;
  const unitIndex = relativeTimeUnits.findIndex(([, size]) => Math.abs(seconds) >= size);
  const primaryIndex = unitIndex === -1 ? relativeTimeUnits.length - 1 : unitIndex;
  const [unit, divisor] = relativeTimeUnits[primaryIndex]!;
  const magnitude = Math.trunc(Math.abs(seconds) / divisor);
  const formatter = new Intl.RelativeTimeFormat(options.locale, { numeric: options.numeric ?? "auto" });
  if (magnitude === 1) {
    const remainder = Math.abs(seconds) - divisor;
    const secondary = relativeTimeUnits.slice(primaryIndex + 1).find(([, size]) => Math.trunc(remainder / size) > 0);
    if (secondary) {
      return formatCompoundRelativeTime(
        options.locale,
        seconds < 0 ? -1 : 1,
        [unit, magnitude],
        [secondary[0], Math.trunc(remainder / secondary[1])],
      );
    }
  }
  return formatter.format(seconds < 0 ? -magnitude : magnitude, unit);
}
