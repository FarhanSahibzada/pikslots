import type { InfrastructureError, Result, UnauthorizedError } from '../../shared';
import type { ReviewsPage, ReviewSummary } from '../repository';
import type { ReviewStatus } from '../review.entity';

export interface FindBusinessReviewsCommand {
  businessId: string;
  status?: ReviewStatus;
  cursor?: string | null;
  limit?: number;
}

export interface BusinessReviewsResult extends ReviewsPage {
  summary: ReviewSummary;
}

export const IFindBusinessReviewsUseCase = Symbol('IFindBusinessReviewsUseCase');

export interface FindBusinessReviewsUseCase {
  execute(
    command: FindBusinessReviewsCommand,
  ): Promise<Result<BusinessReviewsResult, UnauthorizedError | InfrastructureError>>;
}
