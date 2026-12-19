import type { InfrastructureError, Result, UnauthorizedError } from '../../shared';
import type { CustomerNotFoundError } from '../errors';
import type { LatestBookingAnswers } from '../repository/customer.repository';

export const IFindLatestBookingAnswersUseCase = Symbol('IFindLatestBookingAnswersUseCase');

export interface FindLatestBookingAnswersCommand {
  customerId: string;
}

export interface FindLatestBookingAnswersUseCase {
  execute(
    command: FindLatestBookingAnswersCommand,
  ): Promise<
    Result<
      LatestBookingAnswers | null,
      UnauthorizedError | CustomerNotFoundError | InfrastructureError
    >
  >;
}
