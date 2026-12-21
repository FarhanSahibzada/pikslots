import type { InfrastructureError, Result } from '../../shared';
import type { BusinessNotFoundError } from '../../business/errors';
import type { ReviewsPage } from '../repository';

export interface FindPublishedReviewsCommand {
  businessSlug: string;
  cursor?: string | null;
  limit?: number;
}

export interface PublishedReviewsResult extends ReviewsPage {
  averageRating: number | null;
  count: number;
}

export const IFindPublishedReviewsUseCase = Symbol('IFindPublishedReviewsUseCase');

export interface FindPublishedReviewsUseCase {
  execute(
    command: FindPublishedReviewsCommand,
  ): Promise<Result<PublishedReviewsResult, BusinessNotFoundError | InfrastructureError>>;
}
