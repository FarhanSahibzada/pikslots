import type { InfrastructureError, Result, UnauthorizedError, ValidationError } from '../../shared';
import type { BusinessNotFoundError } from '../errors';
import type { Business } from '../business.entity';
import type { BusinessReviewSettings } from '../value-objects';

export interface UpdateBusinessReviewSettingsCommand {
  id: string;
  reviewSettings: BusinessReviewSettings;
}

export const IUpdateBusinessReviewSettingsUseCase = Symbol('IUpdateBusinessReviewSettingsUseCase');

export interface UpdateBusinessReviewSettingsUseCase {
  execute(
    command: UpdateBusinessReviewSettingsCommand,
  ): Promise<
    Result<
      Business,
      BusinessNotFoundError | UnauthorizedError | ValidationError | InfrastructureError
    >
  >;
}
