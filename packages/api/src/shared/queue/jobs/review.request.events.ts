import type { Job } from 'bullmq';

export const REVIEW_REQUEST_JOBS = {
  /** Email one booking's customer a review link. */
  SEND: 'review.request.send',
  /** "Request reviews": queue a SEND for each recent booking not yet asked. */
  REQUEST_ALL: 'review.request.all',
} as const;

/**
 * Who started the request:
 * - `schedule`: the review email an hour after the booking (needs the setting on)
 * - `business`: "Request reviews" in Settings → Reviews
 * - `customer`: "Write a review" on the booking page. Sent even if the booking
 *   was already asked, because the customer asked for the link.
 */
export type ReviewRequestSource = 'schedule' | 'business' | 'customer';

export interface ReviewRequestSendJobData {
  bookingId: string;
  source: ReviewRequestSource;
}

export interface ReviewRequestAllJobData {
  businessId: string;
  /** User to notify when every request is queued. */
  requestedBy: string;
}

export type ReviewRequestJob =
  | Job<ReviewRequestSendJobData, void, typeof REVIEW_REQUEST_JOBS.SEND>
  | Job<ReviewRequestAllJobData, void, typeof REVIEW_REQUEST_JOBS.REQUEST_ALL>;

/**
 * One queued email per booking at a time: an add with the id of a job still
 * waiting is ignored. Finished jobs are removed (see queue.config.ts), so the
 * id is free again once the job has run.
 */
export const reviewRequestJobId = (bookingId: string) =>
  `review-request-${bookingId}`;
