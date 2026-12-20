/**
 * CSV parsing shared by the API import job and the UI import preview, so both
 * read a file the same way.
 *
 * Follows RFC 4180, leniently: quoted fields with `""` escapes and line breaks
 * inside them, CRLF / LF / CR line endings, a leading UTF-8 BOM, and empty
 * trailing lines. A quote that appears in the middle of an unquoted field is
 * kept as a literal character.
 */

export type CsvParseResult =
  | { ok: true; rows: string[][] }
  | {
      ok: false;
      error: 'unterminated_quote';
      /** 1-based record (spreadsheet row) where the unclosed quoted value starts. */
      row: number;
    };

const BOM = '﻿';

export function parseCsv(text: string): CsvParseResult {
  const input = text.startsWith(BOM) ? text.slice(1) : text;
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;
  let quoteStartRow = 0;
  let i = 0;

  while (i < input.length) {
    const ch = input[i];

    if (inQuotes) {
      if (ch === '"') {
        if (input[i + 1] === '"') {
          field += '"';
          i += 2;
          continue;
        }
        inQuotes = false;
        i++;
        continue;
      }
      field += ch;
      i++;
      continue;
    }

    if (ch === '"' && field.length === 0) {
      inQuotes = true;
      quoteStartRow = rows.length + 1;
      i++;
      continue;
    }

    if (ch === ',') {
      row.push(field);
      field = '';
      i++;
      continue;
    }

    if (ch === '\r' || ch === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
      i += ch === '\r' && input[i + 1] === '\n' ? 2 : 1;
      continue;
    }

    field += ch;
    i++;
  }

  if (inQuotes) return { ok: false, error: 'unterminated_quote', row: quoteStartRow };

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  while (rows.length > 0 && isBlankCsvRow(rows[rows.length - 1]!)) rows.pop();

  return { ok: true, rows };
}

/** True when every cell of the row is empty or whitespace. */
export function isBlankCsvRow(row: string[]): boolean {
  return row.every((cell) => cell.trim() === '');
}

// Mirrors the exporter's formula protection (api/src/shared/csv/csv.util.ts):
// it prefixes `'` to values starting with = + @ tab CR, or `-` not followed by
// a digit or `.`. Only exactly those prefixes are removed again.
const FORMULA_PROTECTED = /^'(?:[=+@\t\r]|-[^0-9.])/;

/** Removes the `'` the exporter adds in front of values a spreadsheet would read as a formula. */
export function unescapeFormulaPrefix(value: string): string {
  return FORMULA_PROTECTED.test(value) ? value.slice(1) : value;
}

/** Header cells are matched ignoring case and surrounding whitespace. */
export function normalizeCsvHeader(header: string): string {
  return header.trim().toLowerCase();
}
