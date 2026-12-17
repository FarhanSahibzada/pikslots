import { Inject, Injectable } from '@nestjs/common';
import {
  IDeleteClassSessionUseCase,
  IEditClassSessionUseCase,
  IFindClassSessionByIdUseCase,
  IFindClassSessionsByBusinessUseCase,
  IFindClassSessionsByCustomerUseCase,
  IRegisterClassSessionUseCase,
} from '@pikslots/domain';
import type {
  DeleteClassSessionUseCase,
  EditClassSessionUseCase,
  FindClassSessionByIdUseCase,
  FindClassSessionsByBusinessUseCase,
  FindClassSessionsByCustomerUseCase,
  RegisterClassSessionUseCase,
} from '@pikslots/domain';

@Injectable()
export class ClassSessionUseCasesFactory {
  @Inject(IRegisterClassSessionUseCase)
  public readonly registerClassSessionUseCase: RegisterClassSessionUseCase;

  @Inject(IEditClassSessionUseCase)
  public readonly editClassSessionUseCase: EditClassSessionUseCase;

  @Inject(IDeleteClassSessionUseCase)
  public readonly deleteClassSessionUseCase: DeleteClassSessionUseCase;

  @Inject(IFindClassSessionByIdUseCase)
  public readonly findClassSessionByIdUseCase: FindClassSessionByIdUseCase;

  @Inject(IFindClassSessionsByBusinessUseCase)
  public readonly findClassSessionsByBusinessUseCase: FindClassSessionsByBusinessUseCase;

  @Inject(IFindClassSessionsByCustomerUseCase)
  public readonly findClassSessionsByCustomerUseCase: FindClassSessionsByCustomerUseCase;
}
