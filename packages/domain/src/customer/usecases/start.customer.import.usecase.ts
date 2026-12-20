import type { InfrastructureError, Result, UnauthorizedError } from '../../shared';
import type { CustomerImport } from '../customer.import.entity';
import type {
  CustomerImportFileInvalidError,
  CustomerImportInvalidStateError,
  CustomerImportNotFoundError,
} from '../errors';

export const IStartCustomerImportUseCase = Symbol('IStartCustomerImportUseCase');

/** Checks the uploaded file and queues the import for processing. */
export interface StartCustomerImportUseCase {
  execute(
    importId: string,
  ): Promise<
    Result<
      CustomerImport,
      | CustomerImportNotFoundError
      | UnauthorizedError
      | CustomerImportInvalidStateError
      | CustomerImportFileInvalidError
      | InfrastructureError
    >
  >;
}
