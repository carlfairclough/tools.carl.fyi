<!-- Generated from package.json and src TSDoc by scripts/generate-tool-documentation.mjs. Do not edit by hand. -->

# @carl.fyi/format

Turn raw values into clear, human-readable numbers, money, file sizes, durations and dates.

[Interactive documentation](https://tools.carl.fyi/packages/format)

## Install

```sh
npm install @carl.fyi/format
```

## Quick start

```ts
import { compactNumber } from "@carl.fyi/format";

compactNumber(1_250_000, { locale: "en-US" });
// => "1.3M"
```

## Entry points

| Import                    | Purpose                |
| ------------------------- | ---------------------- |
| `@carl.fyi/format`        | All public exports     |
| `@carl.fyi/format/dates`  | Focused subpath import |
| `@carl.fyi/format/format` | Focused subpath import |

All entry points are ESM, side-effect-free, and include TypeScript declarations.

## Public API

This is the complete export inventory. The detailed reference below mirrors the APIs demonstrated on the documentation website; its signatures, descriptions, defaults, errors, and examples are compiled from the package source.

| Export                   | Kind      | Import from               | Description                                                          |
| ------------------------ | --------- | ------------------------- | -------------------------------------------------------------------- |
| `dateFromPrefixedPath`   | function  | `@carl.fyi/format/dates`  | Parse a UTC date from a `YYMMDD-` or `YYMMDD_` path segment prefix.  |
| `DateRangeOptions`       | interface | `@carl.fyi/format/dates`  | Options controlling concise date-range formatting.                   |
| `dateToUnixSeconds`      | function  | `@carl.fyi/format/dates`  | Convert a valid date or millisecond timestamp to whole Unix seconds. |
| `formatDateRange`        | function  | `@carl.fyi/format/dates`  | Format a month-and-year date range with an optional open end.        |
| `unixMillisecondsToDate` | function  | `@carl.fyi/format/dates`  | Convert integer Unix milliseconds into a JavaScript date.            |
| `unixSecondsToDate`      | function  | `@carl.fyi/format/dates`  | Convert integer Unix seconds into a JavaScript date.                 |
| `ByteFormatOptions`      | interface | `@carl.fyi/format/format` | Options controlling byte-size formatting.                            |
| `compactNumber`          | function  | `@carl.fyi/format/format` | Format a finite number with compact K, M, B, or T units.             |
| `CompactNumberOptions`   | interface | `@carl.fyi/format/format` | Options controlling compact number formatting.                       |
| `CurrencyOptions`        | interface | `@carl.fyi/format/format` | Options controlling localized currency formatting.                   |
| `DurationOptions`        | interface | `@carl.fyi/format/format` | Options controlling elapsed-duration formatting.                     |
| `formatBytes`            | function  | `@carl.fyi/format/format` | Format a non-negative byte count using decimal or binary units.      |
| `formatCurrency`         | function  | `@carl.fyi/format/format` | Format a finite monetary value for a locale and currency.            |
| `formatDuration`         | function  | `@carl.fyi/format/format` | Format a non-negative duration from milliseconds.                    |
| `formatTimeAgo`          | function  | `@carl.fyi/format/format` | Describe a date relative to an injectable reference clock.           |
| `TimeAgoOptions`         | interface | `@carl.fyi/format/format` | Options controlling relative-time formatting.                        |

# API reference

## `@carl.fyi/format/format`

### `compactNumber`

```ts
compactNumber(value: number, options?: CompactNumberOptions): string
```

Format a finite number with compact K, M, B, or T units.

Values are scaled in powers of 1,000, with promotion beginning at `999.5` so rounding does not produce results such as `1000K`. Values beyond trillions remain expressed in trillions. Locale behaviour is provided by `Intl`.

| Parameter                                  | Type                   | Description                                                                              |
| ------------------------------------------ | ---------------------- | ---------------------------------------------------------------------------------------- |
| `value`                                    | `number`               | The finite number to format.                                                             |
| `options (optional)`                       | `CompactNumberOptions` | Locale and fractional-digit behaviour.                                                   |
| `options.locale (optional)`                | `string`               | Locale used by `Intl.NumberFormat`. Defaults to the runtime locale.                      |
| `options.maximumFractionDigits (optional)` | `number`               | Maximum digits after the decimal point. Default: `one below 10 K/M/B/T, otherwise zero`. |

**Returns:** A localized number followed by its compact unit when applicable.

**Throws**

- `TypeError` when `value` is not finite.
- `RangeError` when `Intl` rejects the locale or digit bound.

**Example**

```ts
import { compactNumber } from "@carl.fyi/format";

compactNumber(1_250_000, { locale: "en-US" });
// => "1.3M"
```

## `@carl.fyi/format/format`

### `formatCurrency`

```ts
formatCurrency(value: number, options?: CurrencyOptions): string
```

Format a finite monetary value for a locale and currency.

Very small non-zero values retain up to six fractional digits by default; other values retain up to two. Currency codes and digit bounds are validated by the host `Intl.NumberFormat` implementation.

| Parameter                                  | Type              | Description                                                          |
| ------------------------------------------ | ----------------- | -------------------------------------------------------------------- |
| `value`                                    | `number`          | The finite monetary amount to format.                                |
| `options (optional)`                       | `CurrencyOptions` | Currency, locale, and fractional-digit behaviour.                    |
| `options.currency (optional)`              | `string`          | ISO 4217 currency code. Default: `"USD"`.                            |
| `options.locale (optional)`                | `string`          | Locale used by `Intl.NumberFormat`. Default: `"en-US"`.              |
| `options.maximumFractionDigits (optional)` | `number`          | Maximum fractional digits. Default: `six below 0.01, otherwise two`. |
| `options.minimumFractionDigits (optional)` | `number`          | Minimum fractional digits. Default: `0`.                             |

**Returns:** A localized currency string.

**Throws**

- `TypeError` when `value` is not finite.
- `RangeError` when `Intl` rejects the currency or digit bounds.

**Example**

```ts
import { formatCurrency } from "@carl.fyi/format";

formatCurrency(12.5, { currency: "GBP", locale: "en-GB" });
// => "£12.5"
```

## `@carl.fyi/format/format`

### `formatBytes`

```ts
formatBytes(bytes: number, options?: ByteFormatOptions): string
```

Format a non-negative byte count using decimal or binary units.

Base 1,024 emits IEC units such as `KiB`; base 1,000 emits SI-style units such as `kB`. Values beyond the available units remain expressed in terabytes. This formats a count and does not inspect a file.

| Parameter                                  | Type                | Description                                                          |
| ------------------------------------------ | ------------------- | -------------------------------------------------------------------- |
| `bytes`                                    | `number`            | The non-negative finite byte count.                                  |
| `options (optional)`                       | `ByteFormatOptions` | Unit base, locale, and fractional-digit behaviour.                   |
| `options.base (optional)`                  | `1000 \| 1024`      | Decimal or binary unit base. Default: `1024`.                        |
| `options.maximumFractionDigits (optional)` | `number`            | Maximum fractional digits. Default: `zero for bytes, otherwise one`. |
| `options.locale (optional)`                | `string`            | Locale used by `Intl.NumberFormat`. Defaults to the runtime locale.  |

**Returns:** A localized value and byte unit separated by a space.

**Throws**

- `RangeError` when `bytes` is negative or not finite.
- `RangeError` when `Intl` rejects the locale or digit bound.

**Example**

```ts
import { formatBytes } from "@carl.fyi/format";

formatBytes(1536);
// => "1.5 KiB"
```

## `@carl.fyi/format/format`

### `formatDuration`

```ts
formatDuration(milliseconds: number, options?: DurationOptions): string
```

Format a non-negative duration from milliseconds.

Clock output includes years, weeks, and days when necessary and can retain the millisecond remainder. A year is a fixed 365-day elapsed-time unit, not a calendar year; a week is exactly seven days. Short output emits at most the two largest non-zero units and intentionally ignores `includeMilliseconds`. Set `showWeeks` or `showYears` to `false` to retain those spans in the next smaller enabled day-based unit.

| Parameter                                | Type                 | Description                                                                 |
| ---------------------------------------- | -------------------- | --------------------------------------------------------------------------- |
| `milliseconds`                           | `number`             | The non-negative finite elapsed duration.                                   |
| `options (optional)`                     | `DurationOptions`    | Output style and millisecond visibility.                                    |
| `options.style (optional)`               | `"clock" \| "short"` | Clock or compact unit output. Default: `"clock"`.                           |
| `options.includeMilliseconds (optional)` | `boolean`            | Append a three-digit millisecond fraction in clock style. Default: `false`. |
| `options.showWeeks (optional)`           | `boolean`            | Convert complete seven-day spans into weeks. Default: `true`.               |
| `options.showYears (optional)`           | `boolean`            | Convert complete 365-day spans into fixed elapsed years. Default: `true`.   |

**Returns:** A clock string or a compact two-unit duration.

**Throws**

- `RangeError` when `milliseconds` is negative or not finite.

**Example**

```ts
import { formatDuration } from "@carl.fyi/format";

formatDuration(33_019_506_250, { includeMilliseconds: true });
// => "1y 2w 3d 04:05:06.250"
```

## `@carl.fyi/format/format`

### `formatTimeAgo`

```ts
formatTimeAgo(value: Date | number, options?: TimeAgoOptions): string
```

Describe a date relative to an injectable reference clock.

The largest applicable unit from years through seconds is selected using fixed unit lengths. While there is one complete leading unit, a completed remainder is included (for example, 90 minutes becomes 1 hr, 30 min). From two leading units onward, the value is truncated (2 hr, 15 min becomes 2 hours). Inject `now` for deterministic output; this is a human-readable approximation, not calendar math.

| Parameter                    | Type                             | Description                                                                      |
| ---------------------------- | -------------------------------- | -------------------------------------------------------------------------------- |
| `value`                      | `Date \| number`                 | The target date or millisecond timestamp.                                        |
| `options (optional)`         | `TimeAgoOptions`                 | Reference clock, locale, and numeric wording.                                    |
| `options.now (optional)`     | `Date \| number`                 | Reference clock as a date or millisecond timestamp. Default: `Date.now()`.       |
| `options.locale (optional)`  | `string`                         | Locale used by `Intl.RelativeTimeFormat`. Defaults to the runtime locale.        |
| `options.numeric (optional)` | `Intl.RelativeTimeFormatNumeric` | Whether terms such as “yesterday” may replace numeric output. Default: `"auto"`. |

**Returns:** A localized relative-time phrase.

**Throws**

- `TypeError` when the target or reference date is invalid.
- `RangeError` when `Intl` rejects the locale or numeric option.

**Example**

```ts
import { formatTimeAgo } from "@carl.fyi/format";

formatTimeAgo(Date.UTC(2026, 7, 25), { now: Date.UTC(2026, 7, 26), locale: "en" });
// => "yesterday"
```

## `@carl.fyi/format/dates`

### `unixSecondsToDate`

```ts
unixSecondsToDate(seconds: number | bigint): Date
```

Convert integer Unix seconds into a JavaScript date.

Number and bigint inputs must fit JavaScript's safe integer range before conversion. The resulting millisecond timestamp must also fit the supported `Date` range. No timezone conversion is performed.

| Parameter | Type               | Description                           |
| --------- | ------------------ | ------------------------------------- |
| `seconds` | `number \| bigint` | Integer seconds since the Unix epoch. |

**Returns:** A date representing the exact Unix timestamp.

**Throws**

- `RangeError` when the input is unsafe, non-integral, or outside the supported `Date` range.

**Example**

```ts
import { unixSecondsToDate } from "@carl.fyi/format";

unixSecondsToDate(1_787_745_600n).toISOString();
// => "2026-08-26T12:00:00.000Z"
```

## `@carl.fyi/format/dates`

### `formatDateRange`

```ts
formatDateRange(start: Date | string, end: Date | string | null, options?: DateRangeOptions): string
```

Format a month-and-year date range with an optional open end.

String inputs use the JavaScript `Date` parser, then formatting is fixed to UTC. Equal formatted endpoints collapse to one label. A `null` end uses the configured present label; this is formatting, not duration calculation.

| Parameter                         | Type                     | Description                                               |
| --------------------------------- | ------------------------ | --------------------------------------------------------- |
| `start`                           | `Date \| string`         | Inclusive range start as a date or parseable date string. |
| `end`                             | `Date \| string \| null` | Range end, or `null` for an ongoing range.                |
| `options (optional)`              | `DateRangeOptions`       | Locale, present label, and month width.                   |
| `options.locale (optional)`       | `string`                 | Locale used by `Intl.DateTimeFormat`. Default: `"en"`.    |
| `options.presentLabel (optional)` | `string`                 | Label used when `end` is `null`. Default: `"Present"`.    |
| `options.month (optional)`        | `"short" \| "long"`      | Month-name width. Default: `"short"`.                     |

**Returns:** A single month label or two labels separated by an en dash.

**Throws**

- `TypeError` when either supplied date is invalid.
- `RangeError` when `Intl` rejects the locale or month option.

**Example**

```ts
import { formatDateRange } from "@carl.fyi/format";

formatDateRange("2024-01-01", null, { locale: "en-GB" });
// => "Jan 2024 – Present"
```

### `dateFromPrefixedPath`

```ts
dateFromPrefixedPath(path: string, pivotYear?: number): Date | null
```

Parse a UTC date from a `YYMMDD-` or `YYMMDD_` path segment prefix.

The first matching path segment is used. Two-digit years at or above the pivot map to 19xx; lower years map to 20xx. Invalid calendar dates return `null`, and the function does not access the filesystem.

| Parameter              | Type     | Description                                                |
| ---------------------- | -------- | ---------------------------------------------------------- |
| `path`                 | `string` | A slash-delimited path or filename to inspect.             |
| `pivotYear (optional)` | `number` | First two-digit year assigned to the 1900s. Default: `70`. |

**Returns:** The parsed midnight UTC date, or `null` when no valid prefix exists.

**Example**

```ts
import { dateFromPrefixedPath } from "@carl.fyi/format";

dateFromPrefixedPath("writing/260826-tools.mdx")?.toISOString();
// => "2026-08-26T00:00:00.000Z"
```

## License

[MIT](./LICENSE)
