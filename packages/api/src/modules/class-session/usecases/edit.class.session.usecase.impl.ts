import { Inject, Injectable } from '@nestjs/common';
import {
  ClassSession,
  err,
  IClassSessionRepository,
  IUserRepository,
  ok,
} from '@pikslots/domain';
import type {
  ClassSessionNotFoundError,
  ClassSessionRepository,
  EditClassSessionCommand,
  EditClassSessionError,
  EditClassSessionUseCase,
  Result,
  UnauthorizedError,
  UserRepository,
} from '@pikslots/domain';
import { SecurityContext } from 'src/shared/security/context/security.context';
import {
  validateGuests,
  validateProvider,
  validateTimeRange,
} from './class.session.validation';

const UNAUTHORIZED_ERROR: UnauthorizedError = {
  kind: 'unauthorized',
  message: 'Cannot edit class session: unauthorized',
  timestamp: new Date(),
};

@Injectable()
export class EditClassSessionUseCaseImpl implements EditClassSessionUseCase {
  constructor(
    @Inject(IClassSessionRepository)
    private readonly classSessionRepository: ClassSessionRepository,
    @Inject(IUserRepository)
    private readonly userRepository: UserRepository,
    private readonly securityContext: SecurityContext,
  ) {}

  async execute(
    command: EditClassSessionCommand,
  ): Promise<Result<ClassSession, EditClassSessionError>> {
    const found = await this.classSessionRepository.findById(command.id);
    if (!found.ok) return err(found.error);
    const existing = found.value;
    if (!existing) {
      return err<ClassSessionNotFoundError>({
        kind: 'class_session_not_found',
        by: 'id',
        value: command.id,
        message: 'Class session not found',
        timestamp: new Date(),
      });
    }

    const isPartOfSameBusiness =
      this.securityContext.businessId === existing.businessId;
    // A Standard user may only edit sessions they run, and can't hand the
    // session to someone else.
    const isSelf =
      existing.isRunBy(this.securityContext.userId) &&
      command.userId === this.securityContext.userId;

    if (
      !ClassSession.canEditClassSession(
        this.securityContext.role,
        isPartOfSameBusiness,
        isSelf,
      )
    )
      return err(UNAUTHORIZED_ERROR);

    const timeRange = validateTimeRange(command.startTime, command.endTime);
    if (!timeRange.ok) return timeRange;

    if (command.userId !== existing.userId) {
      const provider = await validateProvider(
        this.userRepository,
        command.userId,
        existing.businessId,
      );
      if (!provider.ok) return provider;
    }

    const guests = await validateGuests(
      this.classSessionRepository,
      command.customerIds,
      existing.businessId,
    );
    if (!guests.ok) return guests;

    const updated = existing.update({
      userId: command.userId,
      cost: command.cost,
      durationInMins: command.durationInMins,
      seats: command.seats,
      startTime: command.startTime,
      endTime: command.endTime,
      label: command.label,
      notes: command.notes,
      videoLink: command.videoLink,
      guestCustomerIds: command.customerIds,
      updatedBy: command.updatedBy,
    });
    if (!updated.ok) return updated;

    const saved = await this.classSessionRepository.update(updated.value);
    if (!saved.ok) return err(saved.error);

    return ok(updated.value);
  }
}
