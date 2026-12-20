import type {
  CustomerImportAlreadyActiveError,
  CustomerImportFileInvalidError,
  CustomerImportInvalidStateError,
  CustomerImportNotFoundError,
  InfrastructureError,
  UnauthorizedError,
} from '@pikslots/domain';

export const IMPORT_UNAUTHORIZED = (): UnauthorizedError => ({
  kind: 'unauthorized',
  message: 'Access Denied',
  timestamp: new Date(),
});

export const IMPORT_NOT_FOUND = (id: string): CustomerImportNotFoundError => ({
  kind: 'customer_import_not_found',
  id,
  message: 'Customer import not found',
  timestamp: new Date(),
});

export const IMPORT_ALREADY_ACTIVE = (
  importId: string,
): CustomerImportAlreadyActiveError => ({
  kind: 'customer_import_already_active',
  importId,
  message:
    'Another customer import is already running for this business. Wait for it to finish.',
  timestamp: new Date(),
});

export const IMPORT_INVALID_STATE = (
  message: string,
): CustomerImportInvalidStateError => ({
  kind: 'customer_import_invalid_state',
  message,
  timestamp: new Date(),
});

export const IMPORT_FILE_INVALID = (
  message: string,
): CustomerImportFileInvalidError => ({
  kind: 'customer_import_file_invalid',
  message,
  timestamp: new Date(),
});

export const IMPORT_INFRASTRUCTURE = (
  message: string,
  cause: unknown,
): InfrastructureError => ({
  kind: 'infrastructure',
  message,
  timestamp: new Date(),
  cause,
});

/** Where an import's file is stored; the client never chooses it. */
export function customerImportFolder(businessId: string): string {
  return `businesses/${businessId}/customer-imports`;
}

export const CUSTOMER_IMPORT_CONTENT_TYPE = 'text/csv';
