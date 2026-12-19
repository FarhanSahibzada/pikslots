import { Provider } from '@nestjs/common';
import {
  IFindBookingPageDetailsByBusinessSlugUseCase,
  IFindPublicClassSessionsUseCase,
  IRegisterPublicBookingUseCase,
  IRegisterPublicClassBookingUseCase,
} from '@pikslots/domain';
import { FindPublicClassSessionsUseCaseImpl } from './find.public.class.sessions.usecase.impl';
import { RegisterPublicClassBookingUseCaseImpl } from './register.public.class.booking.usecase.impl';
import { FindBookingPageDetailsByBusinessSlugUseCaseImpl } from './find.booking.page.details.by.business.slug.usecase.impl';
import { RegisterPublicBookingUseCaseImpl } from './register.public.booking.usecase.impl';

export const PUBLIC_BOOKING_PAGE_USECASES: Provider[] = [
  {
    useClass: FindBookingPageDetailsByBusinessSlugUseCaseImpl,
    provide: IFindBookingPageDetailsByBusinessSlugUseCase,
  },
  {
    useClass: RegisterPublicBookingUseCaseImpl,
    provide: IRegisterPublicBookingUseCase,
  },
  {
    useClass: FindPublicClassSessionsUseCaseImpl,
    provide: IFindPublicClassSessionsUseCase,
  },
  {
    useClass: RegisterPublicClassBookingUseCaseImpl,
    provide: IRegisterPublicClassBookingUseCase,
  },
];
