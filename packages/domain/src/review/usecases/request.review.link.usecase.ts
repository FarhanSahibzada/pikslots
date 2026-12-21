import type { InfrastructureError, Result } from '../../shared';
import type { BusinessNotFoundError } from '../../business/errors';

export interface RequestReviewLinkCommand {
  businessSlug: string;
  email: string;
}

export const IRequestReviewLinkUseCase = Symbol('IRequestReviewLinkUseCase');

/**
 * "Write a review" on the booking page. Emails a review link when this email
 * belongs to a customer with a booking they can review. Succeeds the same way
 * either way, so it can't be used to find out who is a customer.
 */
export interface RequestReviewLinkUseCase {
  execute(
    command: RequestReviewLinkCommand,
  ): Promise<Result<void, BusinessNotFoundError | InfrastructureError>>;
}
