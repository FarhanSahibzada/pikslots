import type { InfrastructureError, Result, UnauthorizedError } from '../../shared';
import type { ReviewNotFoundError } from '../errors';
import type { Review } from '../review.entity';

export interface UpdateReviewStatusCommand {
  id: string;
  status: 'published' | 'hidden';
}

export const IUpdateReviewStatusUseCase = Symbol('IUpdateReviewStatusUseCase');

export interface UpdateReviewStatusUseCase {
  execute(
    command: UpdateReviewStatusCommand,
  ): Promise<Result<Review, ReviewNotFoundError | UnauthorizedError | InfrastructureError>>;
}
