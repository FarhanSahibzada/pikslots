import { Inject, Injectable } from '@nestjs/common';
import { err, IReviewRepository, ok } from '@pikslots/domain';
import type {
  FindReviewLinkCommand,
  FindReviewLinkUseCase,
  Result,
  ReviewLinkDetails,
  ReviewRepository,
} from '@pikslots/domain';
import { ReviewLinkLoader, type ReviewLinkError } from './review.link.loader';

/** What the review form shows for a link, and whether it was already used. */
@Injectable()
export class FindReviewLinkUseCaseImpl implements FindReviewLinkUseCase {
  constructor(
    private readonly linkLoader: ReviewLinkLoader,
    @Inject(IReviewRepository)
    private readonly reviewRepository: ReviewRepository,
  ) {}

  async execute(
    command: FindReviewLinkCommand,
  ): Promise<Result<ReviewLinkDetails, ReviewLinkError>> {
    const loaded = await this.linkLoader.load(command.token);
    if (!loaded.ok) return err(loaded.error);
    const { booking, business, customer } = loaded.value;

    const reviewed = await this.reviewRepository.existsForBooking(booking.id);
    if (!reviewed.ok) return err(reviewed.error);

    return ok({
      businessId: business.id,
      businessSlug: business.slug,
      businessName: business.name,
      serviceTitle: booking.serviceSnapshot.title,
      bookingStartTime: booking.bookingStartTime,
      timeZone: business.locationDetails.timeZone,
      customerFirstName: customer?.name.firstName ?? '',
      alreadyReviewed: reviewed.value,
    });
  }
}
