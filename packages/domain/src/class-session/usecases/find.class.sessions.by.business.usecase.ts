import type { InfrastructureError, Result, UnauthorizedError } from '../../shared';
import type { ClassSession } from '../class.session.entity';

export interface FindClassSessionsByBusinessQuery {
  businessId: string;
  startDateTime: string; // ISO 8601
  endDateTime: string; // ISO 8601
  userId?: string; // only sessions run by this provider
}

export const IFindClassSessionsByBusinessUseCase = Symbol('IFindClassSessionsByBusinessUseCase');

export interface FindClassSessionsByBusinessUseCase {
  execute(
    query: FindClassSessionsByBusinessQuery,
  ): Promise<Result<ClassSession[], UnauthorizedError | InfrastructureError>>;
}
