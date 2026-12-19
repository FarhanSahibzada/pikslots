import { Inject, Injectable } from '@nestjs/common';
import { err, IPublicBookingPageRepository, ok } from '@pikslots/domain';
import type {
  ClassNotFoundError,
  FindPublicClassSessionsError,
  FindPublicClassSessionsQuery,
  FindPublicClassSessionsUseCase,
  OnlineBookingDisabledError,
  PublicBookingPageDetailsNotFound,
  PublicBookingPageRepository,
  PublicClassWithSessions,
  Result,
} from '@pikslots/domain';
import { bookingWindowRange } from '@pikslots/datetime';

@Injectable()
export class FindPublicClassSessionsUseCaseImpl implements FindPublicClassSessionsUseCase {
  constructor(
    @Inject(IPublicBookingPageRepository)
    private readonly publicBookingPageRepository: PublicBookingPageRepository,
  ) {}

  async execute(
    query: FindPublicClassSessionsQuery,
  ): Promise<Result<PublicClassWithSessions, FindPublicClassSessionsError>> {
    const businessResult =
      await this.publicBookingPageRepository.findBusinessDetailsByBusinessSlug(
        query.businessSlug,
      );
    if (!businessResult.ok) return err(businessResult.error);

    const business = businessResult.value;
    if (!business) {
      return err<PublicBookingPageDetailsNotFound>({
        kind: 'booking_page_not_found',
        by: 'businessSlug',
        value: query.businessSlug,
        message: 'Business not found for the given slug',
        timestamp: new Date(),
      });
    }

    if (!business.onlineBookingEnabled) {
      return err<OnlineBookingDisabledError>({
        kind: 'online_booking_disabled',
        businessId: business.id,
        message: 'This business is not accepting online bookings',
        timestamp: new Date(),
      });
    }

    // Hidden classes are found too: hiding only takes a class off the page,
    // its direct link still books.
    const classResult =
      await this.publicBookingPageRepository.findClassByIdForBusiness(
        query.classId,
        business.id,
      );
    if (!classResult.ok) return err(classResult.error);
    if (!classResult.value) {
      return err<ClassNotFoundError>({
        kind: 'class_not_found',
        by: 'id',
        value: query.classId,
        message: 'Class not found',
        timestamp: new Date(),
      });
    }

    const window = bookingWindowRange(
      business.locationDetails.timeZone,
      business.bookingPolicies.leadTime,
      business.bookingPolicies.scheduleWindow,
    );
    if (window.start >= window.end) {
      return ok({ class: classResult.value, sessions: [] });
    }

    const sessionsResult =
      await this.publicBookingPageRepository.findClassSessionsForClass(
        query.classId,
        window.start,
        window.end,
      );
    if (!sessionsResult.ok) return err(sessionsResult.error);

    return ok({ class: classResult.value, sessions: sessionsResult.value });
  }
}
