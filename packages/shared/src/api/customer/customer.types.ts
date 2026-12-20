import type { CustomFieldAnswer } from '../business/value-objects';

// --- Shared sub-types ---

export type CustomerSocialLinks = Record<string, string>;

// --- Requests ---

export interface RegisterCustomerInput {
  firstName: string;
  lastName: string;
  profileImageUrl: string | null;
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
  customerSocialLinks: CustomerSocialLinks;
  additionalFields?: Record<string, string> | null;
  businessId: string;
}

export interface EditCustomerInput {
  id: string;
  firstName: string;
  lastName: string;
  profileImageUrl: string | null;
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
  customerSocialLinks: CustomerSocialLinks;
  businessId: string;
}

export interface DebounceCustomerSearchByBusinessRequest {
  searchString: string;
}

// --- Responses ---
export interface PartialCustomerResponse {
  id: string;
  firstName: string;
  lastName: string;
  email: string | null;
  profileImageUrl: string | null;
}

export interface FullCustomerResponse {
  id: string;
  firstName: string;
  lastName: string;
  profileImageUrl: string | null;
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
  customerSocialLinks: CustomerSocialLinks;
  additionalFields: Record<string, string> | null;
  businessId: string;
}

export interface RegisterCustomerResponse {
  message: 'success';
  id: string;
}

export type FindAllCustomersByBusinessResponse = PartialCustomerResponse[];

export type DebounceCustomerSearchByBusinessResponse = PartialCustomerResponse[];

export interface EditCustomerResponse {
  message: 'success';
}

export interface DeleteCustomerResponse {
  message: 'success';
}

export type FindCustomerByIdResponse = FullCustomerResponse;

export interface UpdateCustomerProfileImageInput {
  profileImageKey: string;
}

export interface UpdateCustomerProfileImageResponse {
  message: 'success';
}

/**
 * The custom field answers of the customer's most recently made booking that
 * has any, or null when there is none.
 */
export type FindLatestBookingAnswersResponse = {
  /** The appointment's booking reference, or the guest's own reference on a class session. */
  bookingRef: string;
  /** The service or class title at booking time. */
  title: string;
  /** When the appointment or class session starts, ISO 8601 UTC. */
  startTime: string;
  answers: CustomFieldAnswer[];
} | null;

// --- Import ---

export type CustomerImportStatus =
  | 'awaiting_upload'
  | 'queued'
  | 'processing'
  | 'completed'
  | 'failed';

export interface CustomerImportIssue {
  /** Spreadsheet row number in the uploaded file; the header is row 1. */
  row: number;
  kind: 'skipped' | 'failed';
  errors: string[];
}

export interface CreateCustomerImportInput {
  fileName: string;
  /** File size in bytes, checked against CUSTOMER_IMPORT_LIMITS.maxBytes. */
  size: number;
}

export interface CreateCustomerImportResponse {
  importId: string;
  /** Presigned PUT URL. Upload the file with `Content-Type: text/csv`. */
  uploadUrl: string;
}

export interface CustomerImportResponse {
  id: string;
  businessId: string;
  status: CustomerImportStatus;
  fileName: string;
  /** Data rows in the file, known once processing starts. */
  totalRows: number | null;
  processedRows: number;
  created: number;
  skipped: number;
  failed: number;
  /** Skipped and failed rows with reasons; only the first ones are kept. */
  issues: CustomerImportIssue[];
  /** True when there are more skipped or failed rows than `issues` lists. */
  issuesTruncated: boolean;
  /** Why the whole import failed, when status is 'failed'. */
  error: string | null;
  createdAt: string;
  finishedAt: string | null;
}

export interface StartCustomerImportResponse {
  message: 'success';
}
