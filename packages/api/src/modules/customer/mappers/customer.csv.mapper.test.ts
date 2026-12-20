import { CUSTOMER_CSV_COLUMNS } from '@pikslots/shared';
import {
  CUSTOMER_CSV_HEADER_LINE,
  toCustomerCsvValues,
  toCustomersCsv,
  type CustomerCsvSource,
} from './customer.csv.mapper';

function customer(
  overrides: Partial<CustomerCsvSource> = {},
): CustomerCsvSource {
  return {
    id: 'cus-1',
    name: { firstName: 'Ada', lastName: 'Lovelace' },
    email: 'ada@example.com',
    additionalEmail: null,
    primaryPhone: '+44 20 1234',
    additionalPhone: null,
    company: null,
    address: null,
    city: 'London',
    state: null,
    zipCode: null,
    country: 'UK',
    notes: null,
    customerSocialLinks: {} as CustomerCsvSource['customerSocialLinks'],
    additionalFields: null,
    createdAt: new Date('2026-12-01T10:00:00.000Z'),
    ...overrides,
  };
}

const column = (name: (typeof CUSTOMER_CSV_COLUMNS)[number]) =>
  CUSTOMER_CSV_COLUMNS.indexOf(name);

describe('customer.csv.mapper', () => {
  it('writes the columns in order, social platforms and Additional Fields before Created At', () => {
    expect(CUSTOMER_CSV_HEADER_LINE).toBe(
      'Customer ID,First Name,Last Name,Email,Additional Email,Primary Phone,Additional Phone,Company,Address,City,State,Zip Code,Country,Notes,Website,Instagram,Facebook,Tiktok,X,Youtube,LinkedIn,Additional Fields,Created At',
    );
  });

  it('writes one value per column, nulls as empty cells', () => {
    const values = toCustomerCsvValues(customer());
    expect(values).toHaveLength(CUSTOMER_CSV_COLUMNS.length);
    expect(values[column('First Name')]).toBe('Ada');
    expect(values[column('Company')]).toBeNull();
    expect(values[column('Created At')]).toBe('2026-12-01T10:00:00.000Z');

    // A leading + gets the formula-protection quote; import removes it again.
    const line = toCustomersCsv([customer()]).split('\r\n')[1];
    expect(line).toBe(
      "cus-1,Ada,Lovelace,ada@example.com,,'+44 20 1234,,,,London,,,UK,,,,,,,,,,2026-12-01T10:00:00.000Z",
    );
  });

  it('reads social links saved with either key casing', () => {
    const values = toCustomerCsvValues(
      customer({
        customerSocialLinks: {
          instagram: 'https://instagram.com/ada',
          Website: 'https://ada.example.com',
          LinkedIn: '',
          linkedin: 'https://linkedin.com/in/ada',
        } as unknown as CustomerCsvSource['customerSocialLinks'],
      }),
    );
    expect(values[column('Instagram')]).toBe('https://instagram.com/ada');
    expect(values[column('Website')]).toBe('https://ada.example.com');
    expect(values[column('LinkedIn')]).toBe('https://linkedin.com/in/ada');
    expect(values[column('Tiktok')]).toBe('');
  });

  it('writes additional fields as a JSON object, or empty', () => {
    expect(
      toCustomerCsvValues(
        customer({ additionalFields: { 'Preferred stylist': 'Bob' } }),
      )[column('Additional Fields')],
    ).toBe('{"Preferred stylist":"Bob"}');
    expect(
      toCustomerCsvValues(customer({ additionalFields: {} }))[
        column('Additional Fields')
      ],
    ).toBe('');
  });

  it('protects formula-looking values', () => {
    const line = toCustomersCsv([customer({ notes: '=HYPERLINK("x")' })]);
    expect(line).toContain(`"'=HYPERLINK(""x"")"`);
  });
});
