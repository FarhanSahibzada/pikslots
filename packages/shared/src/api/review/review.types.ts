// Mirrors @pikslots/domain's ReviewStatus.
export type ReviewStatus = 'pending' | 'published' | 'hidden';

/** The API's message for a review link past its 30 days, so the page can say so. */
export const REVIEW_LINK_EXPIRED_MESSAGE = 'This review link has expired';

export const REVIEW_INPUT_LIMITS = {
  minRating: 1,
  maxRating: 5,
  commentMaxLength: 2000,
  replyMaxLength: 1000,
  /** Reviews per page when no limit is given. */
  pageSize: 20,
  maxPageSize: 50,
} as const;

// --- Requests ---

export interface FindBusinessReviewsQuery {
  status?: ReviewStatus;
  cursor?: string;
  limit?: number;
}

export interface UpdateReviewStatusInput {
  status: 'published' | 'hidden';
}

export interface ReplyToReviewInput {
  /** Empty removes the reply. */
  reply: string;
}

export interface FindPublishedReviewsQuery {
  cursor?: string;
  limit?: number;
}

export interface RequestReviewLinkInput {
  email: string;
}

export interface SubmitReviewInput {
  rating: number;
  comment: string;
}

// --- Responses ---

export interface ReviewResponse {
  id: string;
  bookingId: string;
  customerId: string;
  customerName: string;
  serviceTitle: string;
  bookingStartTime: string; // ISO 8601 UTC
  rating: number;
  comment: string;
  status: ReviewStatus;
  publishedAt: string | null;
  reply: string | null;
  repliedAt: string | null;
  createdAt: string;
}

export interface ReviewSummaryResponse {
  /** Average of published reviews, one decimal; null when there are none. */
  averageRating: number | null;
  publishedCount: number;
  pendingCount: number;
  hiddenCount: number;
  totalCount: number;
}

export interface FindBusinessReviewsResponse {
  reviews: ReviewResponse[];
  nextCursor: string | null;
  summary: ReviewSummaryResponse;
}

export type UpdateReviewStatusResponse = ReviewResponse;
export type ReplyToReviewResponse = ReviewResponse;

export interface RequestBusinessReviewsResponse {
  message: 'queued';
}

/** A published review as the booking page shows it. */
export interface PublicReviewResponse {
  id: string;
  /** First name and last initial, e.g. "Amina K." */
  customerName: string;
  serviceTitle: string;
  rating: number;
  comment: string;
  reply: string | null;
  repliedAt: string | null;
  createdAt: string;
}

export interface FindPublishedReviewsResponse {
  reviews: PublicReviewResponse[];
  nextCursor: string | null;
  averageRating: number | null;
  count: number;
}

export interface RequestReviewLinkResponse {
  message: 'success';
}

export interface ReviewLinkResponse {
  businessSlug: string;
  businessName: string;
  serviceTitle: string;
  bookingStartTime: string; // ISO 8601 UTC
  timeZone: string;
  customerFirstName: string;
  alreadyReviewed: boolean;
}

export interface SubmitReviewResponse {
  /** `published` when the business auto-publishes reviews, `pending` otherwise. */
  status: ReviewStatus;
}
