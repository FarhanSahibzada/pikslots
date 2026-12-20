import { Provider } from '@nestjs/common';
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
  IProcessCustomerImportUseCase,
} from '@pikslots/domain';
import { RegisterCustomerUseCaseImpl } from './register.customer.usecase.impl';
import { EditCustomerUseCaseImpl } from './edit.customer.usecase.impl';
import { DeleteCustomerUseCaseImpl } from './delete.customer.usecase.impl';
import { FindAllCustomersByBusinessUseCaseImpl } from './find.all.customers.by.business.usecase.impl';
import { FindCustomerByIdUseCaseImpl } from './find.customer.by.id.usecase.impl';
import { UpdateCustomerProfileImageUseCaseImpl } from './update.customer.profile.image.usecase.impl';
import { DebounceCustomerSearchByBusinessIdUseCaseImpl } from './debounce.customer.search.by.business.id.usecase.impl';
import { ExportCustomersByBusinessUseCaseImpl } from './export.customers.by.business.usecase.impl';
import { FindLatestBookingAnswersUseCaseImpl } from './find.latest.booking.answers.usecase.impl';
import { CreateCustomerImportUseCaseImpl } from './create.customer.import.usecase.impl';
import { StartCustomerImportUseCaseImpl } from './start.customer.import.usecase.impl';
import { FindCustomerImportUseCaseImpl } from './find.customer.import.usecase.impl';
import { ProcessCustomerImportUseCaseImpl } from './process.customer.import.usecase.impl';

export const CUSTOMER_USECASES: Provider[] = [
  { useClass: RegisterCustomerUseCaseImpl, provide: IRegisterCustomerUseCase },
  { useClass: EditCustomerUseCaseImpl, provide: IEditCustomerUseCase },
  { useClass: DeleteCustomerUseCaseImpl, provide: IDeleteCustomerUseCase },
  {
    useClass: FindAllCustomersByBusinessUseCaseImpl,
    provide: IFindAllCustomersByBusinessUseCase,
  },
  { useClass: FindCustomerByIdUseCaseImpl, provide: IFindCustomerByIdUseCase },
  {
    useClass: UpdateCustomerProfileImageUseCaseImpl,
    provide: IUpdateCustomerProfileImageUseCase,
  },
  {
    useClass: DebounceCustomerSearchByBusinessIdUseCaseImpl,
    provide: IDebounceCustomerSearchByBusinessIdUseCase,
  },
  {
    useClass: ExportCustomersByBusinessUseCaseImpl,
    provide: IExportCustomersByBusinessUseCase,
  },
  {
    useClass: FindLatestBookingAnswersUseCaseImpl,
    provide: IFindLatestBookingAnswersUseCase,
  },
  {
    useClass: CreateCustomerImportUseCaseImpl,
    provide: ICreateCustomerImportUseCase,
  },
  {
    useClass: StartCustomerImportUseCaseImpl,
    provide: IStartCustomerImportUseCase,
  },
  {
    useClass: FindCustomerImportUseCaseImpl,
    provide: IFindCustomerImportUseCase,
  },
  // Not request scoped: the BullMQ worker runs it outside any request.
  {
    useClass: ProcessCustomerImportUseCaseImpl,
    provide: IProcessCustomerImportUseCase,
  },
];
