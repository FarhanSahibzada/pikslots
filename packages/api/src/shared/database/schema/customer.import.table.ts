import { Insertable, Selectable, Updateable } from 'kysely';
import type {
  CustomerImportIssue,
  CustomerImportStatus,
} from '@pikslots/domain';

export interface CustomerImportTable {
  id: string;
  business_id: string; // fk → businesses.id (cascade)
  created_by: string;
  status: CustomerImportStatus;
  file_key: string;
  file_name: string;
  total_rows: number | null;
  processed_rows: number;
  created_count: number;
  skipped_count: number;
  failed_count: number;
  issues: CustomerImportIssue[]; // jsonb, capped at CUSTOMER_IMPORT_MAX_STORED_ISSUES
  error: string | null;
  created_at: Date;
  updated_at: Date;
  finished_at: Date | null;
}

export type CustomerImportTableSelect = Selectable<CustomerImportTable>;
export type CustomerImportTableInsert = Insertable<CustomerImportTable>;
export type CustomerImportTableUpdate = Updateable<CustomerImportTable>;
