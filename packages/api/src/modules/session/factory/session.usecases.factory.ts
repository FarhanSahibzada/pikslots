import { Inject, Injectable } from '@nestjs/common';
import { IDeleteSessionUseCase, IGetSessionUseCase } from '@pikslots/domain';
import type { DeleteSessionUseCase, GetSessionUseCase } from '@pikslots/domain';

@Injectable()
export class SessionUsecasesFactory {
  @Inject(IGetSessionUseCase)
  public readonly getSessionUsecase: GetSessionUseCase;

  @Inject(IDeleteSessionUseCase)
  public readonly deleteSessionUsecase: DeleteSessionUseCase;
}
