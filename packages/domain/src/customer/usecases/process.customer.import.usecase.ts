import type { InfrastructureError, Result } from '../../shared';
import type { CustomerImport } from '../customer.import.entity';

export const IProcessCustomerImportUseCase = Symbol('IProcessCustomerImportUseCase');

/**
 * Runs in the background worker, with no request or caller: everything it
 * needs is on the import itself.
 */
export interface ProcessCustomerImportUseCase {
  /**
   * Reads the uploaded CSV and adds its customers chunk by chunk, resuming
   * after the last saved chunk. A problem with the file finishes the import as
   * failed and still returns ok; an error result means "retry later". Returns
   * null when the import no longer exists.
   */
  execute(importId: string): Promise<Result<CustomerImport | null, InfrastructureError>>;
  /** Marks the import failed once its job has run out of retries. */
  markFailed(importId: string, reason: string): Promise<Result<void, InfrastructureError>>;
}
