import { Provider } from '@nestjs/common';
import {
  IFindBusinessReviewsUseCase,
  IFindPublishedReviewsUseCase,
  IFindReviewLinkUseCase,
  IReplyToReviewUseCase,
  IRequestBusinessReviewsUseCase,
  IRequestReviewLinkUseCase,
  ISubmitReviewUseCase,
  IUpdateReviewStatusUseCase,
} from '@pikslots/domain';
import { FindBusinessReviewsUseCaseImpl } from './find.business.reviews.usecase.impl';
import { UpdateReviewStatusUseCaseImpl } from './update.review.status.usecase.impl';
import { ReplyToReviewUseCaseImpl } from './reply.to.review.usecase.impl';
import { RequestBusinessReviewsUseCaseImpl } from './request.business.reviews.usecase.impl';
import { FindReviewLinkUseCaseImpl } from './find.review.link.usecase.impl';
import { SubmitReviewUseCaseImpl } from './submit.review.usecase.impl';
import { RequestReviewLinkUseCaseImpl } from './request.review.link.usecase.impl';
import { FindPublishedReviewsUseCaseImpl } from './find.published.reviews.usecase.impl';

export const REVIEW_USECASES: Provider[] = [
  {
    useClass: FindBusinessReviewsUseCaseImpl,
    provide: IFindBusinessReviewsUseCase,
  },
  {
    useClass: UpdateReviewStatusUseCaseImpl,
    provide: IUpdateReviewStatusUseCase,
  },
  { useClass: ReplyToReviewUseCaseImpl, provide: IReplyToReviewUseCase },
  {
    useClass: RequestBusinessReviewsUseCaseImpl,
    provide: IRequestBusinessReviewsUseCase,
  },
  { useClass: FindReviewLinkUseCaseImpl, provide: IFindReviewLinkUseCase },
  { useClass: SubmitReviewUseCaseImpl, provide: ISubmitReviewUseCase },
  {
    useClass: RequestReviewLinkUseCaseImpl,
    provide: IRequestReviewLinkUseCase,
  },
  {
    useClass: FindPublishedReviewsUseCaseImpl,
    provide: IFindPublishedReviewsUseCase,
  },
];
