import { Inject, Injectable } from '@nestjs/common';
import {
  IRegisterCustomerUseCase,
  IEditCustomerUseCase,
  IDeleteCustomerUseCase,
  IFindAllCustomersByBusinessUseCase,
  IFindCustomerByIdUseCase,
  IUpdateCustomerProfileImageUseCase,
  IDebounceCustomerSearchByBusinessIdUseCase,
  IExportCustomersByBusinessUseCase,
  IFindLatestBookingAnswersUseCase,
  ICreateCustomerImportUseCase,
  IStartCustomerImportUseCase,
  IFindCustomerImportUseCase,
} from '@pikslots/domain';
import type {
  RegisterCustomerUseCase,
  EditCustomerUseCase,
  DeleteCustomerUseCase,
  FindAllCustomersByBusinessUseCase,
  FindCustomerByIdUseCase,
  UpdateCustomerProfileImageUseCase,
  DebounceCustomerSearchByBusinessIdUseCase,
  ExportCustomersByBusinessUseCase,
  FindLatestBookingAnswersUseCase,
  CreateCustomerImportUseCase,
  StartCustomerImportUseCase,
  FindCustomerImportUseCase,
} from '@pikslots/domain';

@Injectable()
export class CustomerUseCasesFactory {
  @Inject(IRegisterCustomerUseCase)
  public readonly registerCustomerUseCase: RegisterCustomerUseCase;

  @Inject(IEditCustomerUseCase)
  public readonly editCustomerUseCase: EditCustomerUseCase;

  @Inject(IDeleteCustomerUseCase)
  public readonly deleteCustomerUseCase: DeleteCustomerUseCase;

  @Inject(IFindAllCustomersByBusinessUseCase)
  public readonly findAllCustomersByBusinessUseCase: FindAllCustomersByBusinessUseCase;

  @Inject(IFindCustomerByIdUseCase)
  public readonly findCustomerByIdUseCase: FindCustomerByIdUseCase;

  @Inject(IUpdateCustomerProfileImageUseCase)
  public readonly updateCustomerProfileImageUseCase: UpdateCustomerProfileImageUseCase;

  @Inject(IDebounceCustomerSearchByBusinessIdUseCase)
  public readonly debounceCustomerSearchByBusinessIdUseCase: DebounceCustomerSearchByBusinessIdUseCase;

  @Inject(IExportCustomersByBusinessUseCase)
  public readonly exportCustomersByBusinessUseCase: ExportCustomersByBusinessUseCase;

  @Inject(IFindLatestBookingAnswersUseCase)
  public readonly findLatestBookingAnswersUseCase: FindLatestBookingAnswersUseCase;

  @Inject(ICreateCustomerImportUseCase)
  public readonly createCustomerImportUseCase: CreateCustomerImportUseCase;

  @Inject(IStartCustomerImportUseCase)
  public readonly startCustomerImportUseCase: StartCustomerImportUseCase;

  @Inject(IFindCustomerImportUseCase)
  public readonly findCustomerImportUseCase: FindCustomerImportUseCase;
}
