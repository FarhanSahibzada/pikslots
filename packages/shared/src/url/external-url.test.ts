import { describe, expect, test } from 'bun:test';
import { safeExternalUrl } from './external-url';

describe('safeExternalUrl', () => {
  test.each([
    ['https://example.com', 'https://example.com/'],
    ['http://example.com/terms?x=1', 'http://example.com/terms?x=1'],
    ['  https://instagram.com/salon  ', 'https://instagram.com/salon'],
    ['example.com', 'https://example.com/'],
    ['www.example.com/about', 'https://www.example.com/about'],
    ['//example.com/path', 'https://example.com/path'],
  ])('keeps %j as %j', (input, expected) => {
    expect(safeExternalUrl(input)).toBe(expected);
  });

  test.each([
    'javascript:alert(1)',
    'JavaScript:alert(1)',
    ' javascript:alert(1)',
    'java\tscript:alert(1)',
    'java\nscript:alert(1)',
    'data:text/html,<script>alert(1)</script>',
    'vbscript:msgbox(1)',
    'mailto:someone@example.com',
    'file:///etc/passwd',
    '/relative/path',
    'https://',
    '',
    '   ',
  ])('refuses %j', (input) => {
    expect(safeExternalUrl(input)).toBeUndefined();
  });

  test('refuses nothing at all', () => {
    expect(safeExternalUrl(null)).toBeUndefined();
    expect(safeExternalUrl(undefined)).toBeUndefined();
  });
});
