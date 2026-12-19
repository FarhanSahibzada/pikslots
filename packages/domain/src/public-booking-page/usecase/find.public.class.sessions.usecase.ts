import type { InfrastructureError, Result } from '../../shared';
import type { ClassNotFoundError } from '../../class';
import type { OnlineBookingDisabledError, PublicBookingPageDetailsNotFound } from '../errors';
import type { PublicClassWithSessions } from '../public.booking.page.props';

export interface FindPublicClassSessionsQuery {
  businessSlug: string;
  classId: string;
}

export type FindPublicClassSessionsError =
  | PublicBookingPageDetailsNotFound
  | OnlineBookingDisabledError
  | ClassNotFoundError
  | InfrastructureError;

export const IFindPublicClassSessionsUseCase = Symbol('IFindPublicClassSessionsUseCase');

/**
 * A class and its bookable sessions (inside the business's lead time and
 * scheduling window). Works for classes hidden from the booking page, so
 * their direct link still books.
 */
export interface FindPublicClassSessionsUseCase {
  execute(
    query: FindPublicClassSessionsQuery,
  ): Promise<Result<PublicClassWithSessions, FindPublicClassSessionsError>>;
}
