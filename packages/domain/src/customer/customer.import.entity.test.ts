import { describe, expect, it } from 'vitest';
import {
  CUSTOMER_IMPORT_MAX_STORED_ISSUES,
  CUSTOMER_IMPORT_UPLOAD_WINDOW_MS,
  CustomerImport,
  type CustomerImportIssue,
} from './customer.import.entity';

function build(): CustomerImport {
  return CustomerImport.create({
    id: 'imp_1',
    businessId: 'biz_1',
    createdBy: 'user_1',
    fileKey: 'businesses/biz_1/customer-imports/imp_1.csv',
    fileName: 'customers.csv',
  });
}

function unwrap<T>(result: { ok: true; value: T } | { ok: false; error: unknown }): T {
  if (!result.ok) throw new Error(JSON.stringify(result.error));
  return result.value;
}

function processing(totalRows = 10): CustomerImport {
  return unwrap(unwrap(build().markQueued()).markProcessing(totalRows));
}

const issue = (row: number): CustomerImportIssue => ({ row, kind: 'failed', errors: ['bad'] });

describe('CustomerImport', () => {
  it('starts awaiting upload with empty counters', () => {
    const imp = build();
    expect(imp.status).toBe('awaiting_upload');
    expect(imp.processedRows).toBe(0);
    expect(imp.totalRows).toBeNull();
    expect(imp.isActive()).toBe(true);
  });

  it('moves awaiting_upload → queued → processing → completed', () => {
    const done = unwrap(processing(3).complete());
    expect(done.status).toBe('completed');
    expect(done.totalRows).toBe(3);
    expect(done.finishedAt).toBeInstanceOf(Date);
    expect(done.isFinished).toBe(true);
    expect(done.isActive()).toBe(false);
  });

  it('refuses to queue twice', () => {
    const queued = unwrap(build().markQueued());
    expect(queued.markQueued().ok).toBe(false);
  });

  it('lets a processing import be marked processing again so a retry can resume', () => {
    expect(processing().markProcessing(10).ok).toBe(true);
  });

  it('refuses to process before the upload is queued', () => {
    expect(build().markProcessing(1).ok).toBe(false);
  });

  it('refuses to record progress or complete unless processing', () => {
    const queued = unwrap(build().markQueued());
    expect(
      queued.recordChunk({ processedRows: 1, created: 1, skipped: 0, failed: 0, issues: [] }).ok,
    ).toBe(false);
    expect(queued.complete().ok).toBe(false);
  });

  it('adds chunk counts and keeps the processed row checkpoint', () => {
    let imp = processing();
    imp = unwrap(
      imp.recordChunk({ processedRows: 5, created: 3, skipped: 1, failed: 1, issues: [issue(2)] }),
    );
    imp = unwrap(
      imp.recordChunk({ processedRows: 10, created: 2, skipped: 0, failed: 3, issues: [issue(9)] }),
    );
    expect(imp.processedRows).toBe(10);
    expect(imp.createdCount).toBe(5);
    expect(imp.skippedCount).toBe(1);
    expect(imp.failedCount).toBe(4);
    expect(imp.issues.map((i) => i.row)).toEqual([2, 9]);
    expect(imp.issuesTruncated).toBe(true);
  });

  it('stores at most the first CUSTOMER_IMPORT_MAX_STORED_ISSUES issues', () => {
    const many = Array.from({ length: CUSTOMER_IMPORT_MAX_STORED_ISSUES + 5 }, (_, i) =>
      issue(i + 2),
    );
    let imp = unwrap(
      processing().recordChunk({
        processedRows: many.length,
        created: 0,
        skipped: 0,
        failed: many.length,
        issues: many,
      }),
    );
    imp = unwrap(
      imp.recordChunk({
        processedRows: many.length + 1,
        created: 0,
        skipped: 0,
        failed: 1,
        issues: [issue(9999)],
      }),
    );
    expect(imp.issues).toHaveLength(CUSTOMER_IMPORT_MAX_STORED_ISSUES);
    expect(imp.issues[0]?.row).toBe(2);
    expect(imp.failedCount).toBe(many.length + 1);
  });

  it('fails from any unfinished state but not after finishing', () => {
    const failed = unwrap(build().fail('Upload never finished'));
    expect(failed.status).toBe('failed');
    expect(failed.error).toBe('Upload never finished');
    expect(failed.fail('again').ok).toBe(false);
    expect(unwrap(processing().complete()).fail('late').ok).toBe(false);
  });

  it('treats an upload older than the presigned URL as abandoned and inactive', () => {
    const imp = build();
    const later = new Date(imp.createdAt.getTime() + CUSTOMER_IMPORT_UPLOAD_WINDOW_MS + 1);
    expect(imp.isAbandoned(later)).toBe(true);
    expect(imp.isActive(later)).toBe(false);
    expect(unwrap(imp.markQueued()).isAbandoned(later)).toBe(false);
  });

  it('can be started by its creator or a Platform Owner only', () => {
    const imp = build();
    expect(imp.canBeStartedBy('user_1', 'Standard')).toBe(true);
    expect(imp.canBeStartedBy('user_2', 'Business Owner')).toBe(false);
    expect(imp.canBeStartedBy('user_2', 'Platform Owner')).toBe(true);
  });
});
