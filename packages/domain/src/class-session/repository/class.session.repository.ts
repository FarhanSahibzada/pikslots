import type { Result } from '../../shared/result';
import type { FullName, InfrastructureError } from '../../shared';
import type { ClassSessionNotFoundError } from '../errors';
import type { ClassSession } from '../class.session.entity';

/** Display data for one guest on a session (joined from customers). */
export interface ClassSessionGuestSummary {
  customerId: string;
  fullName: FullName;
  email: string | null;
  profileImageUrl: string | null;
}

export interface ClassSessionRepository {
  /** Inserts the session and its guests in one transaction. */
  save(session: ClassSession): Promise<Result<void, InfrastructureError>>;
  /** Updates the session and replaces its guest list in one transaction. */
  update(
    session: ClassSession,
  ): Promise<Result<void, ClassSessionNotFoundError | InfrastructureError>>;
  findById(id: string): Promise<Result<ClassSession | null, InfrastructureError>>;
  /** Sessions overlapping [startDateTime, endDateTime), optionally for one provider. */
  findAllByBusiness(
    businessId: string,
    startDateTime: string,
    endDateTime: string,
    userId?: string,
  ): Promise<Result<ClassSession[], InfrastructureError>>;
  /** Every session the customer is a guest on, oldest first. */
  findAllByBusinessForCustomer(
    businessId: string,
    customerId: string,
  ): Promise<Result<ClassSession[], InfrastructureError>>;
  findGuestSummaries(
    sessionId: string,
  ): Promise<Result<ClassSessionGuestSummary[], InfrastructureError>>;
  /** Of the given customer ids, the ones that exist (not deleted) in the business. */
  findExistingCustomerIds(
    customerIds: string[],
    businessId: string,
  ): Promise<Result<string[], InfrastructureError>>;
}

export const IClassSessionRepository = Symbol('IClassSessionRepository');
