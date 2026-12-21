import { err, ok } from '@pikslots/domain';
import type {
  FindReviewsPageQuery,
  InfrastructureError,
  Result,
  Review,
  ReviewAlreadySubmittedError,
  ReviewNotFoundError,
  ReviewRepository,
  ReviewsPage,
  ReviewSummary,
} from '@pikslots/domain';
import {
  decodeReviewCursor,
  encodeReviewCursor,
  roundAverage,
} from './review.cursor';

/** In-memory ReviewRepository for use case tests. */
export class ReviewRepositoryTestImpl implements ReviewRepository {
  readonly reviews: Review[] = [];

  async save(
    review: Review,
  ): Promise<Result<void, ReviewAlreadySubmittedError | InfrastructureError>> {
    await Promise.resolve();
    if (this.reviews.some((r) => r.bookingId === review.bookingId))
      return err<ReviewAlreadySubmittedError>({
        kind: 'review_already_submitted',
        bookingId: review.bookingId,
        message: 'This booking has already been reviewed',
        timestamp: new Date(),
      });
    this.reviews.push(review);
    return ok(undefined);
  }

  async findById(
    id: string,
  ): Promise<Result<Review | null, InfrastructureError>> {
    await Promise.resolve();
    return ok(this.reviews.find((r) => r.id === id && !r.isDeleted) ?? null);
  }

  async existsForBooking(
    bookingId: string,
  ): Promise<Result<boolean, InfrastructureError>> {
    await Promise.resolve();
    return ok(this.reviews.some((r) => r.bookingId === bookingId));
  }

  async update(
    review: Review,
  ): Promise<Result<void, ReviewNotFoundError | InfrastructureError>> {
    await Promise.resolve();
    const index = this.reviews.findIndex((r) => r.id === review.id);
    if (index === -1)
      return err<ReviewNotFoundError>({
        kind: 'review_not_found',
        by: 'id',
        value: review.id,
        message: `Review not found for id: ${review.id}`,
        timestamp: new Date(),
      });
    this.reviews[index] = review;
    return ok(undefined);
  }

  async findPage(
    query: FindReviewsPageQuery,
  ): Promise<Result<ReviewsPage, InfrastructureError>> {
    await Promise.resolve();
    const cursor = decodeReviewCursor(query.cursor);
    const newestFirst = (a: Review, b: Review) =>
      b.createdAt.getTime() - a.createdAt.getTime() || b.id.localeCompare(a.id);
    const isBeforeCursor = (r: Review) =>
      !cursor ||
      r.createdAt.getTime() < cursor.createdAt.getTime() ||
      (r.createdAt.getTime() === cursor.createdAt.getTime() &&
        r.id < cursor.id);

    const matching = this.reviews
      .filter(
        (r) =>
          r.businessId === query.businessId &&
          !r.isDeleted &&
          (!query.status || r.status === query.status) &&
          isBeforeCursor(r),
      )
      .sort(newestFirst);

    const page = matching.slice(0, query.limit);
    const last = page.at(-1);
    return ok({
      reviews: page,
      nextCursor:
        matching.length > query.limit && last
          ? encodeReviewCursor({ createdAt: last.createdAt, id: last.id })
          : null,
    });
  }

  async summarize(
    businessId: string,
  ): Promise<Result<ReviewSummary, InfrastructureError>> {
    await Promise.resolve();
    const own = this.reviews.filter(
      (r) => r.businessId === businessId && !r.isDeleted,
    );
    const published = own.filter((r) => r.status === 'published');
    const total = published.reduce((sum, r) => sum + r.rating, 0);
    return ok({
      averageRating: published.length
        ? roundAverage(total / published.length)
        : null,
      publishedCount: published.length,
      pendingCount: own.filter((r) => r.status === 'pending').length,
      hiddenCount: own.filter((r) => r.status === 'hidden').length,
      totalCount: own.length,
    });
  }
}
