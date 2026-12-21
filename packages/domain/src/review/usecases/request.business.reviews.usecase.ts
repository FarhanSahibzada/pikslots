import type { InfrastructureError, Result, UnauthorizedError } from '../../shared';
import type { BusinessNotFoundError } from '../../business/errors';

export interface RequestBusinessReviewsCommand {
  businessId: string;
}

export const IRequestBusinessReviewsUseCase = Symbol('IRequestBusinessReviewsUseCase');

/**
 * Starts a background job that emails a review link to every customer whose
 * Completed booking ended in the last 30 days and who hasn't been asked yet.
 * Returns as soon as the job is queued.
 */
export interface RequestBusinessReviewsUseCase {
  execute(
    command: RequestBusinessReviewsCommand,
  ): Promise<Result<void, BusinessNotFoundError | UnauthorizedError | InfrastructureError>>;
}
