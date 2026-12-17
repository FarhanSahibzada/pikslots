import {
  ClassSession,
  ClassSessionGuestSummary,
  ClassSessionNotFoundError,
  ClassSessionRepository,
  err,
  InfrastructureError,
  ok,
  Result,
} from '@pikslots/domain';
import { CUSTOMER_TEST_DATA } from '../../customer/repository/customer.test.data';
import { CLASS_SESSION_TEST_DATA } from './class.session.test.data';

/**
 * In-memory fake for ClassSessionRepository, used for unit testing use cases.
 * Mirrors ClassSessionRepositoryImpl:
 * - every read filters isDeleted
 * - findAllByBusiness uses strict overlap (end > rangeStart AND start < rangeEnd)
 * - update returns ClassSessionNotFoundError when no active row matches
 * - guest summaries and customer lookups read CUSTOMER_TEST_DATA
 */
export class ClassSessionRepositoryTestImpl implements ClassSessionRepository {
  async save(
    session: ClassSession,
  ): Promise<Result<void, InfrastructureError>> {
    await Promise.resolve();
    CLASS_SESSION_TEST_DATA.push(session);
    return ok(undefined);
  }

  async update(
    session: ClassSession,
  ): Promise<Result<void, ClassSessionNotFoundError | InfrastructureError>> {
    await Promise.resolve();
    const index = CLASS_SESSION_TEST_DATA.findIndex(
      (s) => s.id === session.id && !s.isDeleted,
    );
    if (index === -1) {
      return err<ClassSessionNotFoundError>({
        kind: 'class_session_not_found',
        by: 'id',
        value: session.id,
        message: `Class session not found for id: ${session.id}`,
        timestamp: new Date(),
      });
    }
    CLASS_SESSION_TEST_DATA[index] = session;
    return ok(undefined);
  }

  async findById(
    id: string,
  ): Promise<Result<ClassSession | null, InfrastructureError>> {
    await Promise.resolve();
    return ok(
      CLASS_SESSION_TEST_DATA.find((s) => s.id === id && !s.isDeleted) ?? null,
    );
  }

  async findAllByBusiness(
    businessId: string,
    startDateTime: string,
    endDateTime: string,
    userId?: string,
  ): Promise<Result<ClassSession[], InfrastructureError>> {
    await Promise.resolve();
    const rangeStart = new Date(startDateTime).getTime();
    const rangeEnd = new Date(endDateTime).getTime();
    return ok(
      CLASS_SESSION_TEST_DATA.filter(
        (s) =>
          s.businessId === businessId &&
          !s.isDeleted &&
          new Date(s.endTime).getTime() > rangeStart &&
          new Date(s.startTime).getTime() < rangeEnd &&
          (userId === undefined || s.userId === userId),
      ).sort((a, b) => a.startTime.localeCompare(b.startTime)),
    );
  }

  async findAllByBusinessForCustomer(
    businessId: string,
    customerId: string,
  ): Promise<Result<ClassSession[], InfrastructureError>> {
    await Promise.resolve();
    return ok(
      CLASS_SESSION_TEST_DATA.filter(
        (s) =>
          s.businessId === businessId &&
          !s.isDeleted &&
          s.guestCustomerIds.includes(customerId),
      ).sort((a, b) => a.startTime.localeCompare(b.startTime)),
    );
  }

  async findGuestSummaries(
    sessionId: string,
  ): Promise<Result<ClassSessionGuestSummary[], InfrastructureError>> {
    await Promise.resolve();
    const session = CLASS_SESSION_TEST_DATA.find((s) => s.id === sessionId);
    if (!session) return ok([]);
    return ok(
      session.guestCustomerIds.flatMap((customerId) => {
        const customer = CUSTOMER_TEST_DATA.find((c) => c.id === customerId);
        if (!customer) return [];
        return [
          {
            customerId,
            fullName: customer.name,
            email: customer.email,
            profileImageUrl: customer.profileImageUrl,
          },
        ];
      }),
    );
  }

  async findExistingCustomerIds(
    customerIds: string[],
    businessId: string,
  ): Promise<Result<string[], InfrastructureError>> {
    await Promise.resolve();
    return ok(
      customerIds.filter((id) =>
        CUSTOMER_TEST_DATA.some(
          (c) => c.id === id && c.businessId === businessId && !c.isDeleted,
        ),
      ),
    );
  }
}
