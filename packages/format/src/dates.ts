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

export function unixSecondsToDate(seconds: number | bigint): Date {
  const date = new Date(safeIntegerFrom(seconds) * 1000);
  if (!Number.isFinite(date.getTime())) throw new RangeError("timestamp is outside the supported Date range");
  return date;
}

export function unixMillisecondsToDate(milliseconds: number | bigint): Date {
  const date = new Date(safeIntegerFrom(milliseconds));
  if (!Number.isFinite(date.getTime())) throw new RangeError("timestamp is outside the supported Date range");
  return date;
}

export function dateToUnixSeconds(value: Date | number): number {
  const milliseconds = value instanceof Date ? value.getTime() : value;
  if (!Number.isFinite(milliseconds)) throw new TypeError("date must be valid");
  return Math.floor(milliseconds / 1000);
}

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

export interface DateRangeOptions {
  locale?: string;
  presentLabel?: string;
  month?: "short" | "long";
}

export function formatDateRange(start: Date | string, end: Date | string | null, options: DateRangeOptions = {}): string {
  const parse = (value: Date | string) => value instanceof Date ? value : new Date(value);
  const startDate = parse(start);
  const endDate = end ? parse(end) : null;
  if (!Number.isFinite(startDate.getTime()) || (endDate && !Number.isFinite(endDate.getTime()))) throw new TypeError("date range contains an invalid date");
  const formatter = new Intl.DateTimeFormat(options.locale ?? "en", { month: options.month ?? "short", year: "numeric", timeZone: "UTC" });
  const from = formatter.format(startDate);
  const to = endDate ? formatter.format(endDate) : options.presentLabel ?? "Present";
  return from === to ? from : from + " – " + to;
}
