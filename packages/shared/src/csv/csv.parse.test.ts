import { describe, expect, test } from 'bun:test';
import { isBlankCsvRow, normalizeCsvHeader, parseCsv, unescapeFormulaPrefix } from './csv.parse';

function rows(text: string): string[][] {
  const result = parseCsv(text);
  if (!result.ok) throw new Error(`unexpected parse error at row ${result.row}`);
  return result.rows;
}

describe('parseCsv', () => {
  test('splits plain fields and rows', () => {
    expect(rows('a,b,c\n1,2,3')).toEqual([
      ['a', 'b', 'c'],
      ['1', '2', '3'],
    ]);
  });

  test('handles CRLF, LF and lone CR line endings', () => {
    expect(rows('a\r\nb\nc\rd')).toEqual([['a'], ['b'], ['c'], ['d']]);
  });

  test('strips a leading BOM', () => {
    expect(rows('﻿First Name,Email\nAda,ada@example.com')[0]).toEqual(['First Name', 'Email']);
  });

  test('reads quoted fields with commas, escaped quotes and line breaks', () => {
    expect(rows('"Smith, John","say ""hi""","line 1\r\nline 2"')).toEqual([
      ['Smith, John', 'say "hi"', 'line 1\r\nline 2'],
    ]);
  });

  test('keeps empty fields, including trailing ones', () => {
    expect(rows('a,,c,\n,,,\nz')).toEqual([['a', '', 'c', ''], ['', '', '', ''], ['z']]);
  });

  test('drops empty trailing lines but keeps blank lines in the middle', () => {
    expect(rows('a\n\nb\r\n\r\n\n')).toEqual([['a'], [''], ['b']]);
  });

  test('returns no rows for an empty file', () => {
    expect(rows('')).toEqual([]);
    expect(rows('﻿\r\n')).toEqual([]);
  });

  test('keeps a quote in the middle of an unquoted field as text', () => {
    expect(rows('5" screen,x')).toEqual([['5" screen', 'x']]);
  });

  test('reports the row where an unterminated quote starts', () => {
    expect(parseCsv('a\nb\n"never closed\nmore')).toEqual({
      ok: false,
      error: 'unterminated_quote',
      row: 3,
    });
  });
});

describe('unescapeFormulaPrefix', () => {
  test.each([
    ["'=SUM(A1:A2)", '=SUM(A1:A2)'],
    ["'+1 555", '+1 555'],
    ["'@handle", '@handle'],
    ["'\tindent", '\tindent'],
    ["'-abc", '-abc'],
  ])('removes the protective quote from %p', (input, expected) => {
    expect(unescapeFormulaPrefix(input)).toBe(expected);
  });

  test.each(["'-5", "'.5", "'quoted", 'plain', "'"])('leaves %p alone', (input) => {
    expect(unescapeFormulaPrefix(input)).toBe(input);
  });
});

describe('helpers', () => {
  test('isBlankCsvRow', () => {
    expect(isBlankCsvRow(['', '  '])).toBe(true);
    expect(isBlankCsvRow(['', 'x'])).toBe(false);
  });

  test('normalizeCsvHeader ignores case and surrounding whitespace', () => {
    expect(normalizeCsvHeader('  First NAME ')).toBe('first name');
  });
});
