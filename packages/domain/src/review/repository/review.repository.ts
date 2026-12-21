import type { InfrastructureError, Result } from '../../shared';
import type { ReviewAlreadySubmittedError, ReviewNotFoundError } from '../errors';
import type { Review, ReviewStatus } from '../review.entity';

export interface FindReviewsPageQuery {
  businessId: string;
  /** Leave out for every status. */
  status?: ReviewStatus;
  /** The `nextCursor` of the previous page; leave out for the first page. */
  cursor?: string | null;
  limit: number;
}

/** Newest first. `nextCursor` is null on the last page. */
export interface ReviewsPage {
  reviews: Review[];
  nextCursor: string | null;
}

export interface ReviewSummary {
  /** Average rating of published reviews, rounded to one decimal; null when there are none. */
  averageRating: number | null;
  publishedCount: number;
  pendingCount: number;
  hiddenCount: number;
  totalCount: number;
}

export interface ReviewRepository {
  /** Fails with review_already_submitted when the booking already has a review. */
  save(review: Review): Promise<Result<void, ReviewAlreadySubmittedError | InfrastructureError>>;
  findById(id: string): Promise<Result<Review | null, InfrastructureError>>;
  existsForBooking(bookingId: string): Promise<Result<boolean, InfrastructureError>>;
  update(review: Review): Promise<Result<void, ReviewNotFoundError | InfrastructureError>>;
  findPage(query: FindReviewsPageQuery): Promise<Result<ReviewsPage, InfrastructureError>>;
  summarize(businessId: string): Promise<Result<ReviewSummary, InfrastructureError>>;
}

export const IReviewRepository = Symbol('IReviewRepository');
