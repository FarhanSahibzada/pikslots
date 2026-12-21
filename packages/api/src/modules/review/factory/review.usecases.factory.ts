import { Inject, Injectable } from '@nestjs/common';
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
import type {
  FindBusinessReviewsUseCase,
  FindPublishedReviewsUseCase,
  FindReviewLinkUseCase,
  ReplyToReviewUseCase,
  RequestBusinessReviewsUseCase,
  RequestReviewLinkUseCase,
  SubmitReviewUseCase,
  UpdateReviewStatusUseCase,
} from '@pikslots/domain';

@Injectable()
export class ReviewUseCasesFactory {
  @Inject(IFindBusinessReviewsUseCase)
  public readonly findBusinessReviewsUseCase: FindBusinessReviewsUseCase;

  @Inject(IUpdateReviewStatusUseCase)
  public readonly updateReviewStatusUseCase: UpdateReviewStatusUseCase;

  @Inject(IReplyToReviewUseCase)
  public readonly replyToReviewUseCase: ReplyToReviewUseCase;

  @Inject(IRequestBusinessReviewsUseCase)
  public readonly requestBusinessReviewsUseCase: RequestBusinessReviewsUseCase;

  @Inject(IFindReviewLinkUseCase)
  public readonly findReviewLinkUseCase: FindReviewLinkUseCase;

  @Inject(ISubmitReviewUseCase)
  public readonly submitReviewUseCase: SubmitReviewUseCase;

  @Inject(IRequestReviewLinkUseCase)
  public readonly requestReviewLinkUseCase: RequestReviewLinkUseCase;

  @Inject(IFindPublishedReviewsUseCase)
  public readonly findPublishedReviewsUseCase: FindPublishedReviewsUseCase;
}
