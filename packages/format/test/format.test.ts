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
  assert.equal(formatCurrency(12.5), "$12.5");
  assert.equal(formatCurrency(0.0000012), "$0.000001");
  assert.equal(formatBytes(1536), "1.5 KiB");
  assert.equal(formatBytes(1_500_000, { base: 1000 }), "1.5 MB");
  assert.equal(formatDuration(65_000), "1:05");
  assert.equal(formatDuration(90_061_000, { style: "short" }), "1d 1h");
  const now = Date.UTC(2026, 7, 26, 12);
  assert.equal(formatTimeAgo(now - 86_400_000, { now, locale: "en", numeric: "auto" }), "yesterday");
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
  assert.equal(formatDateRange("2024-01-01", "2025-03-01", { locale: "en-GB" }), "Jan 2024 – Mar 2025");
  assert.equal(formatDateRange("2024-01-01", null, { locale: "en-GB" }), "Jan 2024 – Present");
});
