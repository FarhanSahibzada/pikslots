/**
 * Columns of the customers CSV. Export writes them in this order; import
 * matches them by name, ignoring case and surrounding whitespace, so a file
 * from Export Customers can be imported back.
 */

/** One column per social platform, matching the `SocialPlatforms` names. */
export const CUSTOMER_CSV_SOCIAL_COLUMNS = [
  'Website',
  'Instagram',
  'Facebook',
  'Tiktok',
  'X',
  'Youtube',
  'LinkedIn',
] as const;

export const CUSTOMER_CSV_COLUMNS = [
  'Customer ID',
  'First Name',
  'Last Name',
  'Email',
  'Additional Email',
  'Primary Phone',
  'Additional Phone',
  'Company',
  'Address',
  'City',
  'State',
  'Zip Code',
  'Country',
  'Notes',
  ...CUSTOMER_CSV_SOCIAL_COLUMNS,
  /** A JSON object of custom field answers keyed by label, or empty. */
  'Additional Fields',
  'Created At',
] as const;

export type CustomerCsvColumn = (typeof CUSTOMER_CSV_COLUMNS)[number];

/** Export-only columns that import reads past. */
export const CUSTOMER_IMPORT_IGNORED_COLUMNS: readonly CustomerCsvColumn[] = [
  'Customer ID',
  'Created At',
];

/** The only column an import file must have. */
export const CUSTOMER_IMPORT_REQUIRED_COLUMN: CustomerCsvColumn = 'First Name';

/** Headers of the downloadable import template. */
export const CUSTOMER_IMPORT_TEMPLATE_COLUMNS: readonly CustomerCsvColumn[] =
  CUSTOMER_CSV_COLUMNS.filter((column) => !CUSTOMER_IMPORT_IGNORED_COLUMNS.includes(column));

export const CUSTOMER_IMPORT_LIMITS = {
  /** Largest file accepted, in bytes (20 MB). */
  maxBytes: 20 * 1024 * 1024,
  /** Most data rows accepted, not counting the header. */
  maxRows: 100_000,
} as const;
