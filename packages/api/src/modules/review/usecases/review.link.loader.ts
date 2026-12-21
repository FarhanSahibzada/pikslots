import { Inject, Injectable } from '@nestjs/common';
import {
  err,
  IBookingRepository,
  IBusinessRepository,
  ICustomerRepository,
  ok,
} from '@pikslots/domain';
import type {
  Booking,
  BookingNotReviewableError,
  BookingRepository,
  Business,
  BusinessRepository,
  Customer,
  CustomerRepository,
  InfrastructureError,
  Result,
  ReviewLinkInvalidError,
} from '@pikslots/domain';
import {
  REVIEW_LINK_INVALID,
  ReviewTokenService,
} from '../token/review.token.service';

export interface LoadedReviewLink {
  booking: Booking;
  business: Business;
  customer: Customer | null;
}

export type ReviewLinkError =
  | ReviewLinkInvalidError
  | BookingNotReviewableError
  | InfrastructureError;

/**
 * Turns the token in a review link into its booking, business and customer.
 * The link stops working when it expires, when the booking is deleted or moves
 * to another business, and the booking must still be reviewable.
 */
@Injectable()
export class ReviewLinkLoader {
  constructor(
    private readonly tokens: ReviewTokenService,
    @Inject(IBookingRepository)
    private readonly bookingRepository: BookingRepository,
    @Inject(IBusinessRepository)
    private readonly businessRepository: BusinessRepository,
    @Inject(ICustomerRepository)
    private readonly customerRepository: CustomerRepository,
  ) {}

  async load(
    token: string,
  ): Promise<Result<LoadedReviewLink, ReviewLinkError>> {
    const verified = this.tokens.verify(token);
    if (!verified.ok) return err(verified.error);
    const { bookingId, businessId } = verified.value;

    const bookingResult = await this.bookingRepository.findById(bookingId);
    if (!bookingResult.ok) return err(bookingResult.error);
    const booking = bookingResult.value;
    if (!booking || booking.businessId !== businessId)
      return err(REVIEW_LINK_INVALID('invalid'));

    const businessResult = await this.businessRepository.findById(businessId);
    if (!businessResult.ok)
      return err(businessResult.error as InfrastructureError);
    const business = businessResult.value;
    if (!business) return err(REVIEW_LINK_INVALID('invalid'));

    if (!booking.isReviewable())
      return err<BookingNotReviewableError>({
        kind: 'booking_not_reviewable',
        bookingId: booking.id,
        message: "This booking can't be reviewed",
        timestamp: new Date(),
      });

    const customerResult = await this.customerRepository.findById(
      booking.customerId,
    );
    const customer =
      customerResult.ok &&
      customerResult.value &&
      !customerResult.value.isDeleted
        ? customerResult.value
        : null;

    return ok({ booking, business, customer });
  }
}
