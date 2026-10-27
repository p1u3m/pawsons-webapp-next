export type CsvCell = string | number | null | undefined;

// A cell starting with one of these is read by Excel and Sheets as a formula.
const FORMULA = /^[=+\-@\t\r]/;

/** One CSV cell: quoted when needed, and never a formula (a leading ' keeps it text). */
export function csvCell(value: CsvCell): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "number") return String(value);
  const text = FORMULA.test(value) ? `'${value}` : value;
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

/**
 * A CSV file as text. It starts with a byte order mark so Excel opens Thai as UTF-8, and ends
 * lines with CRLF as the format asks.
 */
export function toCsv(rows: CsvCell[][]): string {
  return "﻿" + rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
}
