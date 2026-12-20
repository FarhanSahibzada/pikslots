import { err, ok } from '../shared/result';
import type { Result, ValidationError } from '../shared';
import type { UserRole } from '../user';

// ── Types ─────────────────────────────────────────────────────────────────────

export type CustomerImportStatus =
  | 'awaiting_upload'
  | 'queued'
  | 'processing'
  | 'completed'
  | 'failed';

export interface CustomerImportIssue {
  /** Spreadsheet row number in the uploaded file; the header is row 1. */
  readonly row: number;
  readonly kind: 'skipped' | 'failed';
  readonly errors: string[];
}

/** Only this many skipped / failed rows keep their reasons; the counts stay exact. */
export const CUSTOMER_IMPORT_MAX_STORED_ISSUES = 1000;

/** An upload not started within this window is abandoned (the presigned URL has expired). */
export const CUSTOMER_IMPORT_UPLOAD_WINDOW_MS = 60 * 60 * 1000;

export interface CustomerImportProps {
  readonly id: string;
  readonly businessId: string;
  readonly createdBy: string;
  readonly status: CustomerImportStatus;
  /** Object storage key of the uploaded CSV, chosen by the server. */
  readonly fileKey: string;
  /** Original file name, for display only. */
  readonly fileName: string;
  readonly totalRows: number | null;
  /** Data rows already handled; a retried job resumes after this row. */
  readonly processedRows: number;
  readonly createdCount: number;
  readonly skippedCount: number;
  readonly failedCount: number;
  readonly issues: CustomerImportIssue[];
  readonly error: string | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;
  readonly finishedAt: Date | null;
}

export interface CreateCustomerImportInput {
  id: string;
  businessId: string;
  createdBy: string;
  fileKey: string;
  fileName: string;
}

export interface CustomerImportChunkResult {
  /** Data rows handled so far, including this chunk. */
  processedRows: number;
  created: number;
  skipped: number;
  failed: number;
  issues: CustomerImportIssue[];
}

const invalidState = (from: CustomerImportStatus, action: string): ValidationError => ({
  kind: 'validation',
  message: `Cannot ${action} a customer import that is ${from}`,
  timestamp: new Date(),
});

// ── Entity ────────────────────────────────────────────────────────────────────

/**
 * One CSV import of customers into a business, processed by a background job.
 *
 * awaiting_upload → queued → processing → completed
 *                                       ↘ failed (from any unfinished state)
 */
export class CustomerImport {
  private readonly props: CustomerImportProps;

  private constructor(props: CustomerImportProps) {
    this.props = props;
  }

  static create(input: CreateCustomerImportInput): CustomerImport {
    const now = new Date();
    return new CustomerImport({
      id: input.id,
      businessId: input.businessId,
      createdBy: input.createdBy,
      status: 'awaiting_upload',
      fileKey: input.fileKey,
      fileName: input.fileName,
      totalRows: null,
      processedRows: 0,
      createdCount: 0,
      skippedCount: 0,
      failedCount: 0,
      issues: [],
      error: null,
      createdAt: now,
      updatedAt: now,
      finishedAt: null,
    });
  }

  static reconstitute(props: CustomerImportProps): CustomerImport {
    return new CustomerImport(props);
  }

  // ── Business rules ──────────────────────────────────────────────────────────

  get isFinished(): boolean {
    return this.props.status === 'completed' || this.props.status === 'failed';
  }

  /** An upload that was never started within the presigned URL's lifetime. */
  isAbandoned(now: Date = new Date()): boolean {
    return (
      this.props.status === 'awaiting_upload' &&
      now.getTime() - this.props.createdAt.getTime() > CUSTOMER_IMPORT_UPLOAD_WINDOW_MS
    );
  }

  /** Blocks another import into the same business while this one is in flight. */
  isActive(now: Date = new Date()): boolean {
    return !this.isFinished && !this.isAbandoned(now);
  }

  /** Only the person who uploaded the file, or a Platform Owner, may start processing it. */
  canBeStartedBy(userId: string, role: UserRole): boolean {
    return role === 'Platform Owner' || userId === this.props.createdBy;
  }

  get issuesTruncated(): boolean {
    return this.props.issues.length < this.props.skippedCount + this.props.failedCount;
  }

  // ── Transitions ─────────────────────────────────────────────────────────────

  markQueued(): Result<CustomerImport, ValidationError> {
    if (this.props.status !== 'awaiting_upload')
      return err(invalidState(this.props.status, 'queue'));
    return ok(this.with({ status: 'queued' }));
  }

  /** Also accepts an import already processing, so a retried job can resume. */
  markProcessing(totalRows: number): Result<CustomerImport, ValidationError> {
    if (this.props.status !== 'queued' && this.props.status !== 'processing')
      return err(invalidState(this.props.status, 'process'));
    return ok(this.with({ status: 'processing', totalRows }));
  }

  recordChunk(chunk: CustomerImportChunkResult): Result<CustomerImport, ValidationError> {
    if (this.props.status !== 'processing')
      return err(invalidState(this.props.status, 'record progress on'));
    const room = CUSTOMER_IMPORT_MAX_STORED_ISSUES - this.props.issues.length;
    return ok(
      this.with({
        processedRows: chunk.processedRows,
        createdCount: this.props.createdCount + chunk.created,
        skippedCount: this.props.skippedCount + chunk.skipped,
        failedCount: this.props.failedCount + chunk.failed,
        issues:
          room > 0 ? [...this.props.issues, ...chunk.issues.slice(0, room)] : this.props.issues,
      }),
    );
  }

  complete(): Result<CustomerImport, ValidationError> {
    if (this.props.status !== 'processing') return err(invalidState(this.props.status, 'complete'));
    return ok(this.with({ status: 'completed', finishedAt: new Date() }));
  }

  fail(message: string): Result<CustomerImport, ValidationError> {
    if (this.isFinished) return err(invalidState(this.props.status, 'fail'));
    return ok(this.with({ status: 'failed', error: message, finishedAt: new Date() }));
  }

  private with(changes: Partial<CustomerImportProps>): CustomerImport {
    return new CustomerImport({ ...this.props, ...changes, updatedAt: new Date() });
  }

  // ── Snapshot ────────────────────────────────────────────────────────────────

  toProps(): CustomerImportProps {
    return this.props;
  }

  // ── Getters ─────────────────────────────────────────────────────────────────

  get id(): string {
    return this.props.id;
  }
  get businessId(): string {
    return this.props.businessId;
  }
  get createdBy(): string {
    return this.props.createdBy;
  }
  get status(): CustomerImportStatus {
    return this.props.status;
  }
  get fileKey(): string {
    return this.props.fileKey;
  }
  get fileName(): string {
    return this.props.fileName;
  }
  get totalRows(): number | null {
    return this.props.totalRows;
  }
  get processedRows(): number {
    return this.props.processedRows;
  }
  get createdCount(): number {
    return this.props.createdCount;
  }
  get skippedCount(): number {
    return this.props.skippedCount;
  }
  get failedCount(): number {
    return this.props.failedCount;
  }
  get issues(): CustomerImportIssue[] {
    return this.props.issues;
  }
  get error(): string | null {
    return this.props.error;
  }
  get createdAt(): Date {
    return this.props.createdAt;
  }
  get updatedAt(): Date {
    return this.props.updatedAt;
  }
  get finishedAt(): Date | null {
    return this.props.finishedAt;
  }
}
