/** A scalar value that can be represented in a CSV cell. */
export type CsvValue = string | number | boolean | bigint | Date | null | undefined;

/** Options controlling CSV columns and separators. */
export interface CsvOptions<Row extends Record<string, CsvValue>> {
  /** Column keys in output order. @defaultValue keys of the first row */
  columns?: readonly (keyof Row & string)[];
  /** Single-character cell separator. @defaultValue `","` */
  delimiter?: string;
  /** Whether to include a header row. @defaultValue `true` */
  includeHeader?: boolean;
  /** Line ending inserted between records. @defaultValue `"\\n"` */
  newline?: "\n" | "\r\n";
}

/**
 * Encode one scalar value as a CSV cell.
 *
 * @remarks
 * Nullish values become empty strings and dates use ISO format. Values containing
 * the delimiter, quotes, or line breaks are quoted; internal quotes are doubled.
 *
 * @param value - The scalar value to encode.
 * @param delimiter - The delimiter that triggers quoting. Defaults to `,`.
 * @returns The encoded, possibly quoted cell.
 *
 * @example
 * ```ts
 * csvCell('hello, "world"');
 * // => '"hello, ""world"""'
 * ```
 */
export function csvCell(value: CsvValue, delimiter = ","): string {
  const text = value == null ? "" : value instanceof Date ? value.toISOString() : String(value);
  return text.includes(delimiter) || /["\r\n]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
}

/**
 * Encode records as delimiter-separated text with stable columns.
 *
 * @remarks
 * Columns default to the own enumerable keys of the first row. Missing and
 * nullish cells become empty strings, dates use ISO format, and cells are escaped
 * by {@link csvCell}. This function returns text only and does not write a file.
 *
 * @param rows - The records to encode.
 * @param options - Optional columns, delimiter, header, and line-ending settings.
 * @returns The encoded text, or an empty string for empty inferred input.
 * @throws `TypeError` when the delimiter is not one safe character.
 *
 * @example
 * ```ts
 * toCsv([{ name: "Ada", note: "one,two" }]);
 * // => 'name,note\nAda,"one,two"'
 * ```
 */
export function toCsv<Row extends Record<string, CsvValue>>(
  rows: readonly Row[],
  options: CsvOptions<Row> = {},
): string {
  const delimiter = options.delimiter ?? ",";
  if (delimiter.length !== 1 || delimiter === '"' || /\r|\n/.test(delimiter))
    throw new TypeError("delimiter must be one safe character");
  const columns = options.columns ?? (rows.length ? (Object.keys(rows[0]) as (keyof Row & string)[]) : []);
  const lines: string[] = [];
  if (options.includeHeader !== false) lines.push(columns.map((column) => csvCell(column, delimiter)).join(delimiter));
  for (const row of rows) lines.push(columns.map((column) => csvCell(row[column], delimiter)).join(delimiter));
  return lines.join(options.newline ?? "\n");
}
