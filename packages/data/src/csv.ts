export type CsvValue = string | number | boolean | bigint | Date | null | undefined;

export function csvCell(value: CsvValue, delimiter = ","): string {
  const text = value == null ? "" : value instanceof Date ? value.toISOString() : String(value);
  return text.includes(delimiter) || /["\r\n]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
}

export function toCsv<Row extends Record<string, CsvValue>>(
  rows: readonly Row[],
  options: { columns?: readonly (keyof Row & string)[]; delimiter?: string; includeHeader?: boolean; newline?: "\n" | "\r\n" } = {},
): string {
  const delimiter = options.delimiter ?? ",";
  if (delimiter.length !== 1 || delimiter === '"' || /\r|\n/.test(delimiter)) throw new TypeError("delimiter must be one safe character");
  const columns = options.columns ?? (rows.length ? Object.keys(rows[0]) as (keyof Row & string)[] : []);
  const lines: string[] = [];
  if (options.includeHeader !== false) lines.push(columns.map((column) => csvCell(column, delimiter)).join(delimiter));
  for (const row of rows) lines.push(columns.map((column) => csvCell(row[column], delimiter)).join(delimiter));
  return lines.join(options.newline ?? "\n");
}
