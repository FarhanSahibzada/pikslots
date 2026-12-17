import type { InfrastructureError, Result, UnauthorizedError } from '../../shared';
import type { ClassSession } from '../class.session.entity';

export const IFindClassSessionsByCustomerUseCase = Symbol('IFindClassSessionsByCustomerUseCase');

export interface FindClassSessionsByCustomerUseCase {
  execute(
    businessId: string,
    customerId: string,
  ): Promise<Result<ClassSession[], UnauthorizedError | InfrastructureError>>;
}
