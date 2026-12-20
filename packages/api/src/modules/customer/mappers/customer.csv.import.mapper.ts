import type { CustomerLinks } from '@pikslots/domain';
import {
  CUSTOMER_CSV_COLUMNS,
  CUSTOMER_CSV_SOCIAL_COLUMNS,
  CUSTOMER_IMPORT_IGNORED_COLUMNS,
  CUSTOMER_IMPORT_REQUIRED_COLUMN,
  normalizeCsvHeader,
  unescapeFormulaPrefix,
  type CustomerCsvColumn,
} from '@pikslots/shared';
import { validateSync } from 'class-validator';
import { ImportCustomerRowDto } from '../dto/import.customer.row.dto';

/** Column → cell index in the uploaded file. */
export type CustomerCsvHeaderMap = ReadonlyMap<CustomerCsvColumn, number>;

/** A valid import row, ready to become a customer. */
export interface ImportCustomerRow {
  /** Spreadsheet row number; the header is row 1. */
  row: number;
  firstName: string;
  lastName: string;
  email: string | null;
  additionalEmail: string | null;
  primaryPhone: string | null;
  additionalPhone: string | null;
  company: string | null;
  country: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  zipCode: string | null;
  notes: string | null;
  customerSocialLinks: CustomerLinks;
  additionalFields: Record<string, string> | null;
}

export type ImportCustomerRowResult =
  | { ok: true; value: ImportCustomerRow }
  | { ok: false; errors: string[] };

const MAX_SOCIAL_LINK_LENGTH = 2048;
const MAX_ADDITIONAL_FIELDS = 50;
const MAX_ADDITIONAL_FIELD_LABEL = 255;
const MAX_ADDITIONAL_FIELD_VALUE = 2000;

const COLUMNS_BY_HEADER = new Map<string, CustomerCsvColumn>(
  CUSTOMER_CSV_COLUMNS.filter(
    (column) => !CUSTOMER_IMPORT_IGNORED_COLUMNS.includes(column),
  ).map((column) => [normalizeCsvHeader(column), column]),
);

/**
 * Matches header cells to known columns, ignoring case and surrounding
 * whitespace. Export-only and unknown columns are skipped; when a column
 * appears twice the first one is used. Returns null without First Name.
 */
export function mapCustomerCsvHeader(
  header: string[],
): CustomerCsvHeaderMap | null {
  const map = new Map<CustomerCsvColumn, number>();
  header.forEach((cell, index) => {
    const column = COLUMNS_BY_HEADER.get(normalizeCsvHeader(cell));
    if (column && !map.has(column)) map.set(column, index);
  });
  return map.has(CUSTOMER_IMPORT_REQUIRED_COLUMN) ? map : null;
}

function cell(
  cells: string[],
  header: CustomerCsvHeaderMap,
  column: CustomerCsvColumn,
): string | null {
  const index = header.get(column);
  if (index === undefined) return null;
  const value = unescapeFormulaPrefix(cells[index] ?? '').trim();
  return value === '' ? null : value;
}

function parseAdditionalFields(
  raw: string | null,
):
  | { ok: true; value: Record<string, string> | null }
  | { ok: false; error: string } {
  if (raw === null) return { ok: true, value: null };

  const invalid = {
    ok: false as const,
    error: 'Additional Fields must be a JSON object of text values',
  };
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return invalid;
  }
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed))
    return invalid;

  const entries = Object.entries(parsed);
  if (entries.length > MAX_ADDITIONAL_FIELDS)
    return {
      ok: false,
      error: `Additional Fields can have at most ${MAX_ADDITIONAL_FIELDS} entries`,
    };

  const fields: Record<string, string> = {};
  for (const [label, value] of entries) {
    if (typeof value !== 'string') return invalid;
    if (
      label.length > MAX_ADDITIONAL_FIELD_LABEL ||
      value.length > MAX_ADDITIONAL_FIELD_VALUE
    )
      return { ok: false, error: 'An Additional Fields entry is too long' };
    fields[label] = value;
  }
  return { ok: true, value: entries.length > 0 ? fields : null };
}

/** Turns one data row into an ImportCustomerRow, or the reasons it is invalid. */
export function toImportCustomerRow(
  cells: string[],
  header: CustomerCsvHeaderMap,
  rowNumber: number,
): ImportCustomerRowResult {
  const dto = Object.assign(new ImportCustomerRowDto(), {
    firstName: cell(cells, header, 'First Name') ?? '',
    lastName: cell(cells, header, 'Last Name') ?? '',
    email: cell(cells, header, 'Email'),
    additionalEmail: cell(cells, header, 'Additional Email'),
    primaryPhone: cell(cells, header, 'Primary Phone'),
    additionalPhone: cell(cells, header, 'Additional Phone'),
    company: cell(cells, header, 'Company'),
    country: cell(cells, header, 'Country'),
    address: cell(cells, header, 'Address'),
    city: cell(cells, header, 'City'),
    state: cell(cells, header, 'State'),
    zipCode: cell(cells, header, 'Zip Code'),
    notes: cell(cells, header, 'Notes'),
  });

  const errors = validateSync(dto).flatMap((error) =>
    Object.values(error.constraints ?? {}),
  );

  // Saved with lowercase keys, like the admin Add / Edit customer dialogs.
  const links: Record<string, string> = {};
  for (const platform of CUSTOMER_CSV_SOCIAL_COLUMNS) {
    const value = cell(cells, header, platform);
    if (!value) continue;
    if (value.length > MAX_SOCIAL_LINK_LENGTH)
      errors.push(
        `${platform} must be at most ${MAX_SOCIAL_LINK_LENGTH} characters`,
      );
    else links[platform.toLowerCase()] = value;
  }

  const additionalFields = parseAdditionalFields(
    cell(cells, header, 'Additional Fields'),
  );
  if (!additionalFields.ok) errors.push(additionalFields.error);

  if (errors.length > 0 || !additionalFields.ok) return { ok: false, errors };

  return {
    ok: true,
    value: {
      row: rowNumber,
      ...dto,
      customerSocialLinks: links as CustomerLinks,
      additionalFields: additionalFields.value,
    },
  };
}
