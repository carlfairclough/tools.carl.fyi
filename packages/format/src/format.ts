export interface CompactNumberOptions {
  locale?: string;
  maximumFractionDigits?: number;
}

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

export interface CurrencyOptions {
  currency?: string;
  locale?: string;
  maximumFractionDigits?: number;
  minimumFractionDigits?: number;
}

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

export interface ByteFormatOptions {
  base?: 1000 | 1024;
  maximumFractionDigits?: number;
  locale?: string;
}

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

export interface DurationOptions {
  style?: "clock" | "short";
  includeMilliseconds?: boolean;
}

export function formatDuration(milliseconds: number, options: DurationOptions = {}): string {
  if (!Number.isFinite(milliseconds) || milliseconds < 0) throw new RangeError("milliseconds must be non-negative and finite");
  const style = options.style ?? "clock";
  const wholeSeconds = Math.floor(milliseconds / 1000);
  const days = Math.floor(wholeSeconds / 86400);
  const hours = Math.floor((wholeSeconds % 86400) / 3600);
  const minutes = Math.floor((wholeSeconds % 3600) / 60);
  const seconds = wholeSeconds % 60;
  if (style === "short") {
    return [[days, "d"], [hours, "h"], [minutes, "m"], [seconds, "s"]]
      .filter(([value]) => Number(value) > 0)
      .slice(0, 2)
      .map(([value, unit]) => `${value}${unit}`)
      .join(" ") || "0s";
  }
  const prefix = days ? `${days}d ` : "";
  const clock = `${days || hours ? String(hours).padStart(2, "0") + ":" : ""}${String(minutes).padStart(days || hours ? 2 : 1, "0")}:${String(seconds).padStart(2, "0")}`;
  const fraction = options.includeMilliseconds ? `.${String(Math.floor(milliseconds % 1000)).padStart(3, "0")}` : "";
  return `${prefix}${clock}${fraction}`;
}

export interface TimeAgoOptions {
  now?: Date | number;
  locale?: string;
  numeric?: Intl.RelativeTimeFormatNumeric;
}

export function formatTimeAgo(value: Date | number, options: TimeAgoOptions = {}): string {
  const timestamp = value instanceof Date ? value.getTime() : value;
  const now = options.now instanceof Date ? options.now.getTime() : options.now ?? Date.now();
  if (!Number.isFinite(timestamp) || !Number.isFinite(now)) throw new TypeError("dates must be valid");
  const seconds = (timestamp - now) / 1000;
  const units: Array<[Intl.RelativeTimeFormatUnit, number]> = [["year", 31536000], ["month", 2592000], ["week", 604800], ["day", 86400], ["hour", 3600], ["minute", 60], ["second", 1]];
  const [unit, divisor] = units.find(([, size]) => Math.abs(seconds) >= size) ?? units.at(-1)!;
  return new Intl.RelativeTimeFormat(options.locale, { numeric: options.numeric ?? "auto" }).format(Math.round(seconds / divisor), unit);
}
