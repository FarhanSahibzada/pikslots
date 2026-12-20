import type { InfrastructureError, Result, UnauthorizedError } from '../../shared';
import type { BusinessNotFoundError } from '../errors';
import type { Business } from '../business.entity';
import type { SupportedCurrencies } from '../types/';

export interface UpdateBusinessLocationCommand {
  id: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  currency: SupportedCurrencies;
  timeZone: string;
}

export const IUpdateBusinessLocationUseCase = Symbol('IUpdateBusinessLocationUseCase');

export interface UpdateBusinessLocationUseCase {
  execute(
    command: UpdateBusinessLocationCommand,
  ): Promise<Result<Business, BusinessNotFoundError | UnauthorizedError | InfrastructureError>>;
}
