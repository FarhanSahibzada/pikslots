import type { InfrastructureError, Result, ValidationError } from '../../shared';
import type {
  BookingNotReviewableError,
  ReviewAlreadySubmittedError,
  ReviewLinkInvalidError,
} from '../errors';
import type { Review } from '../review.entity';

export interface SubmitReviewCommand {
  token: string;
  rating: number;
  comment: string;
}

export const ISubmitReviewUseCase = Symbol('ISubmitReviewUseCase');

export interface SubmitReviewUseCase {
  execute(
    command: SubmitReviewCommand,
  ): Promise<
    Result<
      Review,
      | ReviewLinkInvalidError
      | BookingNotReviewableError
      | ReviewAlreadySubmittedError
      | ValidationError
      | InfrastructureError
    >
  >;
}
