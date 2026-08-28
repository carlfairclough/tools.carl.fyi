import test from "node:test";
import assert from "node:assert/strict";
import {
  compactNumber,
  dateFromPrefixedPath,
  dateToUnixSeconds,
  formatBytes,
  formatCurrency,
  formatDateRange,
  formatDuration,
  formatTimeAgo,
  unixSecondsToDate,
} from "../src/index.ts";

test("formatters cover numbers, currencies, bytes, durations, and relative dates", () => {
  assert.equal(compactNumber(999.5, { locale: "en-US" }), "1K");
  assert.equal(compactNumber(-1_250_000, { locale: "en-US" }), "-1.3M");
  assert.throws(() => compactNumber(Number.NaN), /finite/);
  assert.throws(() => compactNumber(1_000, { maximumFractionDigits: -1 }), RangeError);
  assert.equal(formatCurrency(12.5), "$12.5");
  assert.equal(formatCurrency(0.0000012), "$0.000001");
  assert.equal(
    formatCurrency(12.5, { currency: "USD", locale: "en-US", minimumFractionDigits: 2, maximumFractionDigits: 2 }),
    "$12.50",
  );
  assert.throws(() => formatCurrency(Number.POSITIVE_INFINITY), /finite/);
  assert.throws(() => formatCurrency(1, { currency: "invalid" }), RangeError);
  assert.equal(formatBytes(1536), "1.5 KiB");
  assert.equal(formatBytes(1_500_000, { base: 1000 }), "1.5 MB");
  assert.equal(formatBytes(1500, { base: 1000, maximumFractionDigits: 0, locale: "en-US" }), "2 kB");
  assert.throws(() => formatBytes(-1), /non-negative/);
  assert.equal(formatDuration(65_000), "1:05");
  assert.equal(formatDuration(65_250, { includeMilliseconds: true }), "1:05.250");
  assert.equal(formatDuration(90_061_000, { style: "short" }), "1d 1h");
  assert.equal(formatDuration(604_800_000), "1w 00:00:00");
  assert.equal(formatDuration(777_600_000, { style: "short" }), "1w 2d");
  assert.equal(formatDuration(31_536_000_000), "1y 00:00:00");
  assert.equal(formatDuration(33_019_506_250, { includeMilliseconds: true }), "1y 2w 3d 04:05:06.250");
  assert.equal(formatDuration(63_331_200_000, { style: "short" }), "2y 3d");
  assert.equal(formatDuration(33_019_506_250, { showWeeks: false }), "1y 17d 04:05:06");
  assert.equal(formatDuration(33_019_506_250, { showYears: false }), "54w 4d 04:05:06");
  assert.equal(formatDuration(33_019_506_250, { showWeeks: false, showYears: false }), "382d 04:05:06");
  assert.throws(() => formatDuration(-1), /non-negative/);
  const now = Date.UTC(2026, 7, 26, 12);
  assert.equal(formatTimeAgo(now - 86_400_000, { now, locale: "en", numeric: "auto" }), "yesterday");
  assert.equal(formatTimeAgo(now - 86_400_000, { now: new Date(now), locale: "en", numeric: "always" }), "1 day ago");
  assert.equal(formatTimeAgo(now + 90 * 60_000, { now, locale: "en", numeric: "always" }), "in 1 hr, 30 min");
  assert.equal(formatTimeAgo(now + 105 * 60_000, { now, locale: "en", numeric: "always" }), "in 1 hr, 45 min");
  assert.equal(formatTimeAgo(now - 90 * 60_000, { now, locale: "en", numeric: "always" }), "1 hr, 30 min ago");
  assert.equal(formatTimeAgo(now + 120 * 60_000, { now, locale: "en", numeric: "always" }), "in 2 hours");
  assert.equal(formatTimeAgo(now + 135 * 60_000, { now, locale: "en", numeric: "always" }), "in 2 hours");
  assert.equal(formatTimeAgo(now - 135 * 60_000, { now, locale: "en", numeric: "always" }), "2 hours ago");
  assert.equal(formatTimeAgo(now + 36 * 60 * 60_000, { now, locale: "en", numeric: "auto" }), "in 1 day, 12 hr");
  assert.throws(() => formatTimeAgo(Number.NaN, { now }), /valid/);
});

test("Unix timestamp helpers preserve seconds and reject unsafe values", () => {
  const date = unixSecondsToDate(1_787_745_600n);
  assert.equal(date.toISOString(), "2026-08-26T12:00:00.000Z");
  assert.equal(dateToUnixSeconds(date), 1_787_745_600);
  assert.throws(() => unixSecondsToDate(BigInt(Number.MAX_SAFE_INTEGER) + 1n), /safe integer/);
});

test("date utilities parse prefixed paths and format ranges", () => {
  assert.equal(dateFromPrefixedPath("writing/260826-tools.mdx")?.toISOString(), "2026-08-26T00:00:00.000Z");
  assert.equal(dateFromPrefixedPath("writing/261332-invalid.mdx"), null);
  assert.equal(dateFromPrefixedPath("writing/690101-archive.mdx", 50)?.getUTCFullYear(), 1969);
  assert.equal(dateFromPrefixedPath("writing/690101-future.mdx", 70)?.getUTCFullYear(), 2069);
  assert.equal(formatDateRange("2024-01-01", "2025-03-01", { locale: "en-GB" }), "Jan 2024 – Mar 2025");
  assert.equal(formatDateRange("2024-01-01", null, { locale: "en-GB" }), "Jan 2024 – Present");
  assert.equal(
    formatDateRange("2024-01-01", null, { locale: "en-GB", month: "long", presentLabel: "Now" }),
    "January 2024 – Now",
  );
  assert.equal(formatDateRange("2024-01-01", "2024-01-31", { locale: "en-GB" }), "Jan 2024");
  assert.throws(() => formatDateRange("not-a-date", null), /invalid date/);
});
