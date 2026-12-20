import {
  CustomerImport,
  CustomerImportRepository,
  InfrastructureError,
  ok,
  Result,
} from '@pikslots/domain';

/** In-memory imports for unit tests. Reset with `CUSTOMER_IMPORT_TEST_DATA.length = 0`. */
export const CUSTOMER_IMPORT_TEST_DATA: CustomerImport[] = [];

export class CustomerImportRepositoryTestImpl implements CustomerImportRepository {
  async save(
    customerImport: CustomerImport,
  ): Promise<Result<void, InfrastructureError>> {
    await Promise.resolve();
    CUSTOMER_IMPORT_TEST_DATA.push(customerImport);
    return ok(undefined);
  }

  async update(
    customerImport: CustomerImport,
  ): Promise<Result<void, InfrastructureError>> {
    await Promise.resolve();
    const index = CUSTOMER_IMPORT_TEST_DATA.findIndex(
      (item) => item.id === customerImport.id,
    );
    if (index !== -1) CUSTOMER_IMPORT_TEST_DATA[index] = customerImport;
    return ok(undefined);
  }

  async findById(
    id: string,
  ): Promise<Result<CustomerImport | null, InfrastructureError>> {
    await Promise.resolve();
    return ok(CUSTOMER_IMPORT_TEST_DATA.find((item) => item.id === id) ?? null);
  }

  async findUnfinishedByBusiness(
    businessId: string,
  ): Promise<Result<CustomerImport[], InfrastructureError>> {
    await Promise.resolve();
    return ok(
      CUSTOMER_IMPORT_TEST_DATA.filter(
        (item) => item.businessId === businessId && !item.isFinished,
      ),
    );
  }
}
