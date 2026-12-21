import type { InfrastructureError, Result } from '../../shared';
import type { BookingNotReviewableError, ReviewLinkInvalidError } from '../errors';

export interface FindReviewLinkCommand {
  token: string;
}

/** What the review form shows about the booking a link is for. */
export interface ReviewLinkDetails {
  businessId: string;
  businessSlug: string;
  businessName: string;
  serviceTitle: string;
  bookingStartTime: string; // ISO 8601 UTC
  timeZone: string; // the business's time zone
  customerFirstName: string;
  alreadyReviewed: boolean;
}

export const IFindReviewLinkUseCase = Symbol('IFindReviewLinkUseCase');

export interface FindReviewLinkUseCase {
  execute(
    command: FindReviewLinkCommand,
  ): Promise<
    Result<
      ReviewLinkDetails,
      ReviewLinkInvalidError | BookingNotReviewableError | InfrastructureError
    >
  >;
}
