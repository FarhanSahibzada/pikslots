import type { InfrastructureError, Result, UnauthorizedError } from '../../shared';
import type { CustomerImport } from '../customer.import.entity';
import type { CustomerImportAlreadyActiveError, CustomerImportFileInvalidError } from '../errors';

export interface CreateCustomerImportCommand {
  businessId: string;
  fileName: string;
  /** Size of the file the caller is about to upload, in bytes. */
  size: number;
}

export interface CreateCustomerImportResult {
  customerImport: CustomerImport;
  /** Presigned PUT URL for the CSV, at a key chosen by the server. */
  uploadUrl: string;
}

export const ICreateCustomerImportUseCase = Symbol('ICreateCustomerImportUseCase');

export interface CreateCustomerImportUseCase {
  execute(
    command: CreateCustomerImportCommand,
  ): Promise<
    Result<
      CreateCustomerImportResult,
      | UnauthorizedError
      | CustomerImportAlreadyActiveError
      | CustomerImportFileInvalidError
      | InfrastructureError
    >
  >;
}
