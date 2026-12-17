import type { InfrastructureError, Result, UnauthorizedError } from '../../shared';
import type { ClassSessionNotFoundError } from '../errors';

export interface DeleteClassSessionCommand {
  id: string;
  deletedBy: string;
}

export const IDeleteClassSessionUseCase = Symbol('IDeleteClassSessionUseCase');

export interface DeleteClassSessionUseCase {
  execute(
    command: DeleteClassSessionCommand,
  ): Promise<Result<void, ClassSessionNotFoundError | UnauthorizedError | InfrastructureError>>;
}
