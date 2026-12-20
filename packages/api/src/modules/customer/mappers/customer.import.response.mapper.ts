import type { CustomerImport } from '@pikslots/domain';
import type { CustomerImportResponse } from '@pikslots/shared';

export function toCustomerImportResponse(
  customerImport: CustomerImport,
): CustomerImportResponse {
  return {
    id: customerImport.id,
    businessId: customerImport.businessId,
    status: customerImport.status,
    fileName: customerImport.fileName,
    totalRows: customerImport.totalRows,
    processedRows: customerImport.processedRows,
    created: customerImport.createdCount,
    skipped: customerImport.skippedCount,
    failed: customerImport.failedCount,
    issues: customerImport.issues,
    issuesTruncated: customerImport.issuesTruncated,
    error: customerImport.error,
    createdAt: customerImport.createdAt.toISOString(),
    finishedAt: customerImport.finishedAt?.toISOString() ?? null,
  };
}
