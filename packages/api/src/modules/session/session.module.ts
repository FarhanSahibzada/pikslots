import { Module } from '@nestjs/common';
import { ISessionRepository } from '@pikslots/domain';
import { SessionController } from './session.controller';
import { SessionRepositoryImpl } from './repository/session.repository.impl';
import { SessionUsecasesFactory } from './factory/session.usecases.factory';
import { SESSION_USECASES } from './usecases';

@Module({
  controllers: [SessionController],
  providers: [
    SessionUsecasesFactory,
    ...SESSION_USECASES,
    {
      provide: ISessionRepository,
      useClass: SessionRepositoryImpl,
    },
  ],
  exports: [ISessionRepository],
})
export class SessionModule {}
