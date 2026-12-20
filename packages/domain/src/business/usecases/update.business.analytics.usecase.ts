import type { InfrastructureError, Result, UnauthorizedError } from '../../shared';
import type { BusinessNotFoundError, InvalidAnalyticsSettingsError } from '../errors';
import type { Business } from '../business.entity';
import type { BusinessAnalytics } from '../value-objects';

export interface UpdateBusinessAnalyticsCommand {
  id: string;
  analytics: BusinessAnalytics;
}

export const IUpdateBusinessAnalyticsUseCase = Symbol('IUpdateBusinessAnalyticsUseCase');

export interface UpdateBusinessAnalyticsUseCase {
  execute(
    command: UpdateBusinessAnalyticsCommand,
  ): Promise<
    Result<
      Business,
      | BusinessNotFoundError
      | UnauthorizedError
      | InvalidAnalyticsSettingsError
      | InfrastructureError
    >
  >;
}
