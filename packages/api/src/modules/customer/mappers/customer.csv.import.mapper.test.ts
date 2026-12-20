import { parseCsv } from '@pikslots/shared';
import {
  mapCustomerCsvHeader,
  toImportCustomerRow,
  type CustomerCsvHeaderMap,
} from './customer.csv.import.mapper';

function header(cells: string[]): CustomerCsvHeaderMap {
  const map = mapCustomerCsvHeader(cells);
  if (!map) throw new Error('expected a header');
  return map;
}

const BASIC = header(['First Name', 'Last Name', 'Email', 'Primary Phone']);

describe('mapCustomerCsvHeader', () => {
  it('matches columns ignoring case and surrounding whitespace', () => {
    const map = header(['  first name ', 'EMAIL', 'Zip code']);
    expect(map.get('First Name')).toBe(0);
    expect(map.get('Email')).toBe(1);
    expect(map.get('Zip Code')).toBe(2);
  });

  it('ignores Customer ID, Created At and unknown columns', () => {
    const map = header([
      'Customer ID',
      'First Name',
      'Created At',
      'Shoe size',
    ]);
    expect([...map.keys()]).toEqual(['First Name']);
  });

  it('uses the first of two columns with the same name', () => {
    expect(header(['First Name', 'first name']).get('First Name')).toBe(0);
  });

  it('returns null without a First Name column', () => {
    expect(mapCustomerCsvHeader(['Name', 'Email'])).toBeNull();
  });
});

describe('toImportCustomerRow', () => {
  it('maps a valid row, trims cells and turns empty cells into null', () => {
    const result = toImportCustomerRow(
      [' Ada ', '', 'ada@example.com', '  '],
      BASIC,
      2,
    );
    expect(result).toMatchObject({
      ok: true,
      value: {
        row: 2,
        firstName: 'Ada',
        lastName: '',
        email: 'ada@example.com',
        primaryPhone: null,
        company: null,
        customerSocialLinks: {},
        additionalFields: null,
      },
    });
  });

  it('allows an empty Last Name, unlike registering', () => {
    expect(toImportCustomerRow(['Ada', '', '', ''], BASIC, 2).ok).toBe(true);
  });

  it('requires First Name', () => {
    expect(toImportCustomerRow(['', 'Lovelace', '', ''], BASIC, 5)).toEqual({
      ok: false,
      errors: ['First Name is required'],
    });
  });

  it('rejects an invalid email and too-long values, listing every reason', () => {
    const result = toImportCustomerRow(
      ['Ada', 'L', 'not-an-email', '1'.repeat(51)],
      BASIC,
      3,
    );
    expect(result.ok).toBe(false);
    if (!result.ok)
      expect(result.errors).toEqual(
        expect.arrayContaining([
          'Email is not a valid email address',
          'Primary Phone must be at most 50 characters',
        ]),
      );
  });

  it('removes the exporter formula protection', () => {
    const map = header(['First Name', 'Notes']);
    const result = toImportCustomerRow(['Ada', "'=SUM(A1:A2)"], map, 2);
    if (!result.ok) throw new Error('expected ok');
    expect(result.value.notes).toBe('=SUM(A1:A2)');
  });

  it('saves social links with lowercase keys and only when filled in', () => {
    const map = header(['First Name', 'Instagram', 'Website', 'LinkedIn']);
    const result = toImportCustomerRow(
      ['Ada', 'https://instagram.com/ada', '', 'https://linkedin.com/in/ada'],
      map,
      2,
    );
    if (!result.ok) throw new Error('expected ok');
    expect(result.value.customerSocialLinks).toEqual({
      instagram: 'https://instagram.com/ada',
      linkedin: 'https://linkedin.com/in/ada',
    });
  });

  it('parses Additional Fields JSON', () => {
    const map = header(['First Name', 'Additional Fields']);
    const result = toImportCustomerRow(
      ['Ada', '{"Preferred stylist":"Bob"}'],
      map,
      2,
    );
    if (!result.ok) throw new Error('expected ok');
    expect(result.value.additionalFields).toEqual({
      'Preferred stylist': 'Bob',
    });
  });

  it.each(['not json', '[1,2]', '{"Age":42}', '"text"'])(
    'fails only the row when Additional Fields is %p',
    (value) => {
      const map = header(['First Name', 'Additional Fields']);
      expect(toImportCustomerRow(['Ada', value], map, 2)).toEqual({
        ok: false,
        errors: ['Additional Fields must be a JSON object of text values'],
      });
    },
  );

  it('reads a row with fewer cells than the header', () => {
    const parsed = parseCsv('First Name,Last Name,Email\nAda');
    if (!parsed.ok) throw new Error('expected ok');
    const result = toImportCustomerRow(
      parsed.rows[1],
      header(parsed.rows[0]),
      2,
    );
    if (!result.ok) throw new Error('expected ok');
    expect(result.value.email).toBeNull();
  });
});
