import type { InfrastructureError, Result } from '../../shared';
import type {
  AlreadyJoinedClassSessionError,
  ClassSession,
  ClassSessionFullError,
  ClassSessionNotFoundError,
} from '../../class-session';
import type { CustomerAlreadyExistsError, CustomerNotFoundError } from '../../customer';
import type { OnlineBookingDisabledError } from '../errors';
import type { InvalidCustomFieldAnswerError } from '../../business/errors';
import type { PublicBookingContactInput } from './register.public.booking.usecase';

export interface RegisterPublicClassBookingCommand {
  businessId: string;
  classSessionId: string;
  contact: PublicBookingContactInput;
  termsAccepted?: boolean;
}

export type RegisterPublicClassBookingError =
  | OnlineBookingDisabledError
  | InvalidCustomFieldAnswerError
  | ClassSessionNotFoundError
  | ClassSessionFullError
  | AlreadyJoinedClassSessionError
  | CustomerAlreadyExistsError
  | CustomerNotFoundError
  | InfrastructureError;

export interface RegisterPublicClassBookingResult {
  /** The guest's own booking reference, e.g. "BK3KX9M2P". */
  bookingRef: string;
  session: ClassSession;
}

export const IRegisterPublicClassBookingUseCase = Symbol('IRegisterPublicClassBookingUseCase');

/** Books one seat in a scheduled class session for a guest from the public booking page. */
export interface RegisterPublicClassBookingUseCase {
  execute(
    command: RegisterPublicClassBookingCommand,
  ): Promise<Result<RegisterPublicClassBookingResult, RegisterPublicClassBookingError>>;
}
