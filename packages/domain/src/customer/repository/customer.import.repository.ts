import type { InfrastructureError, Result } from '../../shared';
import type { CustomerImport } from '../customer.import.entity';

export interface CustomerImportRepository {
  save(customerImport: CustomerImport): Promise<Result<void, InfrastructureError>>;
  update(customerImport: CustomerImport): Promise<Result<void, InfrastructureError>>;
  findById(id: string): Promise<Result<CustomerImport | null, InfrastructureError>>;
  /** Imports of the business that are not finished yet (they may be abandoned uploads). */
  findUnfinishedByBusiness(
    businessId: string,
  ): Promise<Result<CustomerImport[], InfrastructureError>>;
}

export const ICustomerImportRepository = Symbol('ICustomerImportRepository');
