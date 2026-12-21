import { Inject, Injectable } from '@nestjs/common';
import {
  err,
  IBusinessRepository,
  IReviewRepository,
  ok,
} from '@pikslots/domain';
import type {
  BusinessNotFoundError,
  BusinessRepository,
  FindPublishedReviewsCommand,
  FindPublishedReviewsUseCase,
  InfrastructureError,
  PublishedReviewsResult,
  Result,
  ReviewRepository,
} from '@pikslots/domain';
import { REVIEW_INPUT_LIMITS } from '@pikslots/shared';
import { pageLimit } from './review.access';

/** The booking page's reviews: published only, newest first, with the average. */
@Injectable()
export class FindPublishedReviewsUseCaseImpl implements FindPublishedReviewsUseCase {
  constructor(
    @Inject(IBusinessRepository)
    private readonly businessRepository: BusinessRepository,
    @Inject(IReviewRepository)
    private readonly reviewRepository: ReviewRepository,
  ) {}

  async execute(
    command: FindPublishedReviewsCommand,
  ): Promise<
    Result<PublishedReviewsResult, BusinessNotFoundError | InfrastructureError>
  > {
    const found = await this.businessRepository.findBySlug(
      command.businessSlug,
    );
    if (!found.ok) return err(found.error as InfrastructureError);
    const business = found.value;
    if (!business)
      return err<BusinessNotFoundError>({
        kind: 'business_not_found',
        by: 'slug',
        value: command.businessSlug,
        message: `Business not found against ${command.businessSlug}`,
        timestamp: new Date(),
      });

    const [page, summary] = await Promise.all([
      this.reviewRepository.findPage({
        businessId: business.id,
        status: 'published',
        cursor: command.cursor,
        limit: pageLimit(
          command.limit,
          REVIEW_INPUT_LIMITS.pageSize,
          REVIEW_INPUT_LIMITS.maxPageSize,
        ),
      }),
      this.reviewRepository.summarize(business.id),
    ]);
    if (!page.ok) return err(page.error);
    if (!summary.ok) return err(summary.error);

    return ok({
      ...page.value,
      averageRating: summary.value.averageRating,
      count: summary.value.publishedCount,
    });
  }
}
