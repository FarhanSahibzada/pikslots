import { ok, reviewSendAfterMinutes } from '@pikslots/domain';
import type {
  FindDueReviewRequestsQuery,
  FindReviewRequestCandidatesQuery,
  InfrastructureError,
  Result,
  ReviewRequestCandidate,
  ReviewRequestRepository,
  ReviewSendAfter,
} from '@pikslots/domain';

/** A booking the fake knows about, with what the real queries filter on. */
export interface FakeReviewableBooking extends ReviewRequestCandidate {
  endedAt: Date;
  customerEmail: string | null;
  /** The business's review email setting. */
  sendReviewEmails: boolean;
  /** The business's wait after the booking; 1 hour when left out. */
  sendAfter?: ReviewSendAfter;
  reviewed?: boolean;
}

/**
 * In-memory ReviewRequestRepository. Tests add the reviewable bookings they
 * need to `bookings`; `requested` holds the ones marked as asked.
 */
export class ReviewRequestRepositoryTestImpl implements ReviewRequestRepository {
  readonly bookings: FakeReviewableBooking[] = [];
  readonly requested = new Set<string>();

  async claim(
    bookingId: string,
  ): Promise<Result<boolean, InfrastructureError>> {
    await Promise.resolve();
    if (this.requested.has(bookingId)) return ok(false);
    this.requested.add(bookingId);
    return ok(true);
  }

  async markRequested(
    bookingId: string,
  ): Promise<Result<void, InfrastructureError>> {
    await Promise.resolve();
    this.requested.add(bookingId);
    return ok(undefined);
  }

  async release(bookingId: string): Promise<Result<void, InfrastructureError>> {
    await Promise.resolve();
    this.requested.delete(bookingId);
    return ok(undefined);
  }

  async findDue(
    query: FindDueReviewRequestsQuery,
  ): Promise<Result<ReviewRequestCandidate[], InfrastructureError>> {
    await Promise.resolve();
    const now = query.now.getTime();
    const window = {
      endedAfter: new Date(0),
      endedBefore: query.now,
      afterBookingId: query.afterBookingId,
      limit: query.limit,
    };
    return ok(
      this.window(window, (b) => {
        const sendAt =
          b.endedAt.getTime() +
          reviewSendAfterMinutes(b.sendAfter ?? { value: 1, unit: 'hours' }) *
            60_000;
        return (
          b.sendReviewEmails &&
          sendAt <= now &&
          now - sendAt <= query.maxLateDays * 24 * 60 * 60_000
        );
      }),
    );
  }

  async findRequestableForBusiness(
    businessId: string,
    query: FindReviewRequestCandidatesQuery,
  ): Promise<Result<ReviewRequestCandidate[], InfrastructureError>> {
    await Promise.resolve();
    return ok(this.window(query, (b) => b.businessId === businessId));
  }

  async findLatestReviewableForEmail(
    businessId: string,
    email: string,
    now: Date,
  ): Promise<Result<ReviewRequestCandidate | null, InfrastructureError>> {
    await Promise.resolve();
    const match = this.bookings
      .filter(
        (b) =>
          b.businessId === businessId &&
          !b.reviewed &&
          b.customerEmail?.toLowerCase() === email.trim().toLowerCase() &&
          b.endedAt.getTime() <= now.getTime(),
      )
      .sort((a, b) => b.endedAt.getTime() - a.endedAt.getTime())[0];
    return ok(match ? pick(match) : null);
  }

  private window(
    query: FindReviewRequestCandidatesQuery,
    include: (booking: FakeReviewableBooking) => boolean,
  ): ReviewRequestCandidate[] {
    return this.bookings
      .filter(
        (b) =>
          include(b) &&
          !b.reviewed &&
          !this.requested.has(b.bookingId) &&
          b.endedAt.getTime() >= query.endedAfter.getTime() &&
          b.endedAt.getTime() <= query.endedBefore.getTime() &&
          (!query.afterBookingId || b.bookingId > query.afterBookingId),
      )
      .sort((a, b) => a.bookingId.localeCompare(b.bookingId))
      .slice(0, query.limit)
      .map(pick);
  }
}

function pick(booking: FakeReviewableBooking): ReviewRequestCandidate {
  return { bookingId: booking.bookingId, businessId: booking.businessId };
}
