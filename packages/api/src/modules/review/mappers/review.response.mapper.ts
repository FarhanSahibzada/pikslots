import { Review } from '@pikslots/domain';
import type { ReviewSummary } from '@pikslots/domain';
import type {
  PublicReviewResponse,
  ReviewResponse,
  ReviewSummaryResponse,
} from '@pikslots/shared';

export class ReviewResponseMapper {
  static toReviewResponse(review: Review): ReviewResponse {
    return {
      id: review.id,
      bookingId: review.bookingId,
      customerId: review.customerId,
      customerName: review.customerName,
      serviceTitle: review.serviceTitle,
      bookingStartTime: review.bookingStartTime,
      rating: review.rating,
      comment: review.comment,
      status: review.status,
      publishedAt: review.publishedAt?.toISOString() ?? null,
      reply: review.replyText,
      repliedAt: review.repliedAt?.toISOString() ?? null,
      createdAt: review.createdAt.toISOString(),
    };
  }

  /** Only what the booking page shows: no ids, and the name cut to "Amina K." */
  static toPublicReviewResponse(review: Review): PublicReviewResponse {
    return {
      id: review.id,
      customerName: Review.publicName(review.customerName),
      serviceTitle: review.serviceTitle,
      rating: review.rating,
      comment: review.comment,
      reply: review.replyText,
      repliedAt: review.repliedAt?.toISOString() ?? null,
      createdAt: review.createdAt.toISOString(),
    };
  }

  static toSummaryResponse(summary: ReviewSummary): ReviewSummaryResponse {
    return { ...summary };
  }
}
