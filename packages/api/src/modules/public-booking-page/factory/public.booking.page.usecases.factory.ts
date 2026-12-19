import { Inject, Injectable } from '@nestjs/common';
import {
  IFindBookingPageDetailsByBusinessSlugUseCase,
  IFindPublicClassSessionsUseCase,
  IRegisterPublicBookingUseCase,
  IRegisterPublicClassBookingUseCase,
} from '@pikslots/domain';
import type {
  FindBookingPageDetailsByBusinessSlugUseCase,
  FindPublicClassSessionsUseCase,
  RegisterPublicBookingUseCase,
  RegisterPublicClassBookingUseCase,
} from '@pikslots/domain';

@Injectable()
export class PublicBookingPageUseCaseFactory {
  @Inject(IFindBookingPageDetailsByBusinessSlugUseCase)
  public readonly findBookingPageDetailsByBusinessUseCase: FindBookingPageDetailsByBusinessSlugUseCase;

  @Inject(IRegisterPublicBookingUseCase)
  public readonly registerPublicBookingUseCase: RegisterPublicBookingUseCase;

  @Inject(IFindPublicClassSessionsUseCase)
  public readonly findPublicClassSessionsUseCase: FindPublicClassSessionsUseCase;

  @Inject(IRegisterPublicClassBookingUseCase)
  public readonly registerPublicClassBookingUseCase: RegisterPublicClassBookingUseCase;
}
