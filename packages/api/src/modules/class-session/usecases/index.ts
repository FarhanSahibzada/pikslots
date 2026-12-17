import { Provider } from '@nestjs/common';
import {
  IDeleteClassSessionUseCase,
  IEditClassSessionUseCase,
  IFindClassSessionByIdUseCase,
  IFindClassSessionsByBusinessUseCase,
  IFindClassSessionsByCustomerUseCase,
  IRegisterClassSessionUseCase,
} from '@pikslots/domain';
import { DeleteClassSessionUseCaseImpl } from './delete.class.session.usecase.impl';
import { EditClassSessionUseCaseImpl } from './edit.class.session.usecase.impl';
import { FindClassSessionByIdUseCaseImpl } from './find.class.session.by.id.usecase.impl';
import { FindClassSessionsByBusinessUseCaseImpl } from './find.class.sessions.by.business.usecase.impl';
import { FindClassSessionsByCustomerUseCaseImpl } from './find.class.sessions.by.customer.usecase.impl';
import { RegisterClassSessionUseCaseImpl } from './register.class.session.usecase.impl';

export const CLASS_SESSION_USECASES: Provider[] = [
  {
    useClass: RegisterClassSessionUseCaseImpl,
    provide: IRegisterClassSessionUseCase,
  },
  { useClass: EditClassSessionUseCaseImpl, provide: IEditClassSessionUseCase },
  {
    useClass: DeleteClassSessionUseCaseImpl,
    provide: IDeleteClassSessionUseCase,
  },
  {
    useClass: FindClassSessionByIdUseCaseImpl,
    provide: IFindClassSessionByIdUseCase,
  },
  {
    useClass: FindClassSessionsByBusinessUseCaseImpl,
    provide: IFindClassSessionsByBusinessUseCase,
  },
  {
    useClass: FindClassSessionsByCustomerUseCaseImpl,
    provide: IFindClassSessionsByCustomerUseCase,
  },
];
