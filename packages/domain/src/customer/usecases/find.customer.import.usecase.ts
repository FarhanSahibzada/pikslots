import type { InfrastructureError, Result, UnauthorizedError } from '../../shared';
import type { CustomerImport } from '../customer.import.entity';
import type { CustomerImportNotFoundError } from '../errors';

export const IFindCustomerImportUseCase = Symbol('IFindCustomerImportUseCase');

export interface FindCustomerImportUseCase {
  execute(
    importId: string,
  ): Promise<
    Result<CustomerImport, CustomerImportNotFoundError | UnauthorizedError | InfrastructureError>
  >;
}
