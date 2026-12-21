import type {
  InfrastructureError,
  Result,
  UnauthorizedError,
  ValidationError,
} from '../../shared';
import type { ReviewNotFoundError } from '../errors';
import type { Review } from '../review.entity';

export interface ReplyToReviewCommand {
  id: string;
  /** An empty reply removes it. */
  reply: string;
}

export const IReplyToReviewUseCase = Symbol('IReplyToReviewUseCase');

export interface ReplyToReviewUseCase {
  execute(
    command: ReplyToReviewCommand,
  ): Promise<
    Result<
      Review,
      ReviewNotFoundError | UnauthorizedError | ValidationError | InfrastructureError
    >
  >;
}
