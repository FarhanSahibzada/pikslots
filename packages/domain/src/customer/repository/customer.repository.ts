import type { Result } from '../../shared/result';
import type { FullName, InfrastructureError } from '../../shared';
import type { CustomerAlreadyExistsError, CustomerNotFoundError } from '../errors';
import type { Customer } from '../customer.entity';
import type { CustomFieldAnswer } from '../../business/value-objects/booking.vo';

/** The custom field answers of a customer's most recently made booking that has any. */
export interface LatestBookingAnswers {
  /** The booking reference of the appointment, or of the guest's seat on a class session. */
  bookingRef: string;
  /** The service or class title at booking time. */
  title: string;
  /** When the appointment or class session starts, ISO 8601 UTC. */
  startTime: string;
  answers: CustomFieldAnswer[];
}

export interface CustomerRepository {
  save(customer: Customer): Promise<Result<void, CustomerAlreadyExistsError | InfrastructureError>>;
  findById(
    id: string,
  ): Promise<Result<Customer | null, CustomerNotFoundError | InfrastructureError>>;
  findAllByBusiness(businessId: string): Promise<Result<Customer[], InfrastructureError>>;
  debounceCustomerSearchByBusiness(
    businessId: string,
    searchString: string,
  ): Promise<
    Result<
      | { id: string; fullName: FullName; profileImageUrl: string | null; email: string | null }[]
      | null,
      InfrastructureError
    >
  >;
  findCustomerListByBusiness(
    businessId: string,
  ): Promise<
    Result<
      { id: string; fullName: FullName; profileImageUrl: string | null; email: string | null }[],
      InfrastructureError
    >
  >;
  update(customer: Customer): Promise<Result<void, CustomerNotFoundError | InfrastructureError>>;
  delete(id: string): Promise<Result<void, CustomerNotFoundError | InfrastructureError>>;
  existsByEmail(email: string, businessId: string): Promise<Result<boolean, InfrastructureError>>;
  findByEmailOrName(
    email: string | null,
    fullname: { firstName: string; lastName: string },
    businessId: string,
  ): Promise<Result<Customer | null, InfrastructureError>>;
  /**
   * The answers from the customer's most recently made booking, appointment or
   * class seat, that has custom field answers. Null when there is none.
   */
  findLatestBookingAnswers(
    customerId: string,
  ): Promise<Result<LatestBookingAnswers | null, InfrastructureError>>;
}

export const ICustomerRepository = Symbol('ICustomerRepository');
