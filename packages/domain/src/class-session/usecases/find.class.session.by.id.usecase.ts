import type { InfrastructureError, Result, UnauthorizedError } from '../../shared';
import type { ClassSessionNotFoundError } from '../errors';
import type { ClassSessionGuestSummary } from '../repository';
import type { ClassSession } from '../class.session.entity';

export interface ClassSessionWithGuests {
  session: ClassSession;
  guests: ClassSessionGuestSummary[];
}

export const IFindClassSessionByIdUseCase = Symbol('IFindClassSessionByIdUseCase');

export interface FindClassSessionByIdUseCase {
  execute(
    id: string,
  ): Promise<
    Result<
      ClassSessionWithGuests,
      ClassSessionNotFoundError | UnauthorizedError | InfrastructureError
    >
  >;
}
