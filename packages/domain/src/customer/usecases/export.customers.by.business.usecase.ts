import type { Customer } from '../customer.entity';
import type { InfrastructureError, Result, UnauthorizedError } from '../../shared';

export const IExportCustomersByBusinessUseCase = Symbol('IExportCustomersByBusinessUseCase');

export interface ExportCustomersByBusinessUseCase {
  /** Returns the customers as a stream; reading it throws on a database failure. */
  execute(
    businessId: string,
  ): Promise<Result<AsyncIterable<Customer>, UnauthorizedError | InfrastructureError>>;
}
