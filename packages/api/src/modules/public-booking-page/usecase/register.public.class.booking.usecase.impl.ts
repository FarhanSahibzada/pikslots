import { InjectQueue } from '@nestjs/bullmq';
import { Inject, Injectable, Logger } from '@nestjs/common';
import {
  err,
  IBusinessRepository,
  IClassSessionRepository,
  ICustomerRepository,
  IPublicBookingPageRepository,
  IUserRepository,
  ok,
} from '@pikslots/domain';
import type {
  Business,
  BookingTeamEvent,
  ClassSession,
  ClassSessionNotFoundError,
  ClassSessionRepository,
  Customer,
  BusinessRepository,
  CustomerRepository,
  InfrastructureError,
  OnlineBookingDisabledError,
  PublicBookingPageRepository,
  RegisterPublicClassBookingCommand,
  RegisterPublicClassBookingError,
  RegisterPublicClassBookingResult,
  RegisterPublicClassBookingUseCase,
  Result,
  UserRepository,
} from '@pikslots/domain';
import { bookingWindowRange, formatIsoInTimezone } from '@pikslots/datetime';
import { Queue } from 'bullmq';
import { BOOKING_TEAM_NOTIFICATION_QUEUE } from 'src/shared/queue/jobs/pikslot.events';
import type { BookingTeamNotificationJobData } from 'src/shared/queue/jobs';
import { PikslotEmailService } from 'src/shared/email/pikslot.email.service';
import { findOrCreatePublicCustomer } from './find.or.create.public.customer';

const sessionNotFound = (
  sessionId: string,
  message = 'Class session not found',
): ClassSessionNotFoundError => ({
  kind: 'class_session_not_found',
  by: 'id',
  value: sessionId,
  message,
  timestamp: new Date(),
});

@Injectable()
export class RegisterPublicClassBookingUseCaseImpl implements RegisterPublicClassBookingUseCase {
  private readonly logger = new Logger(
    RegisterPublicClassBookingUseCaseImpl.name,
  );

  constructor(
    @Inject(IBusinessRepository)
    private readonly businessRepository: BusinessRepository,
    @Inject(IClassSessionRepository)
    private readonly classSessionRepository: ClassSessionRepository,
    @Inject(IPublicBookingPageRepository)
    private readonly publicBookingPageRepository: PublicBookingPageRepository,
    @Inject(ICustomerRepository)
    private readonly customerRepository: CustomerRepository,
    @Inject(IUserRepository)
    private readonly userRepository: UserRepository,
    private readonly emailService: PikslotEmailService,
    @InjectQueue(BOOKING_TEAM_NOTIFICATION_QUEUE)
    private readonly teamNotificationQueue: Queue<
      BookingTeamNotificationJobData,
      void,
      BookingTeamEvent
    >,
  ) {}

  async execute(
    command: RegisterPublicClassBookingCommand,
  ): Promise<
    Result<RegisterPublicClassBookingResult, RegisterPublicClassBookingError>
  > {
    // Checked first so a business that is not taking online bookings never
    // gets a customer record or a seat written for it.
    const businessResult = await this.businessRepository.findById(
      command.businessId,
    );
    if (!businessResult.ok)
      return err(businessResult.error as InfrastructureError);
    const business = businessResult.value;
    if (!business) return err(sessionNotFound(command.classSessionId));

    if (!business.onlineBookingEnabled) {
      return err<OnlineBookingDisabledError>({
        kind: 'online_booking_disabled',
        businessId: business.id,
        message: 'This business is not accepting online bookings',
        timestamp: new Date(),
      });
    }

    const sessionResult = await this.classSessionRepository.findById(
      command.classSessionId,
    );
    if (!sessionResult.ok) return err(sessionResult.error);
    const session = sessionResult.value;
    if (!session || session.businessId !== business.id || !session.classId) {
      return err(sessionNotFound(command.classSessionId));
    }

    // The class itself must still exist; hidden classes still book.
    const classResult =
      await this.publicBookingPageRepository.findClassByIdForBusiness(
        session.classId,
        business.id,
      );
    if (!classResult.ok) return err(classResult.error);
    if (!classResult.value) return err(sessionNotFound(session.id));

    if (!this.isInsideBookingWindow(business, session)) {
      return err(
        sessionNotFound(
          session.id,
          'This class session can no longer be booked',
        ),
      );
    }

    const customerResult = await findOrCreatePublicCustomer(
      this.customerRepository,
      business.id,
      command.contact,
    );
    if (!customerResult.ok) return err(customerResult.error);
    const customer = customerResult.value;

    const added = await this.classSessionRepository.addGuestIfSeatAvailable(
      session.id,
      customer.id,
      customer.id,
    );
    if (!added.ok) return err(added.error);
    const { bookingRef } = added.value;

    await this.notify(business, session, customer, bookingRef, command);

    return ok({ bookingRef, session });
  }

  private isInsideBookingWindow(
    business: Business,
    session: ClassSession,
  ): boolean {
    const window = bookingWindowRange(
      business.locationDetails.timeZone,
      business.bookingPolicies.leadTime,
      business.bookingPolicies.scheduleWindow,
    );
    const startsAt = new Date(session.startTime).getTime();
    return (
      startsAt >= new Date(window.start).getTime() &&
      startsAt < new Date(window.end).getTime()
    );
  }

  /** Confirmation email to the guest and a "new booking" for the team. Failures are logged, not returned. */
  private async notify(
    business: Business,
    session: ClassSession,
    customer: Customer,
    bookingRef: string,
    command: RegisterPublicClassBookingCommand,
  ): Promise<void> {
    const timeZone = business.locationDetails.timeZone;
    const bookingDate = formatIsoInTimezone(
      session.startTime,
      timeZone,
      'yyyy-MM-dd',
    );

    const email = command.contact.email?.trim();
    if (email) {
      const providerResult = await this.userRepository.findById(session.userId);
      const provider = providerResult.ok ? providerResult.value : null;

      const sent = await this.emailService.sendEmail({
        to: email,
        subject: `Your class booking is confirmed — ${bookingRef}`,
        template: 'booking-confirmation',
        context: {
          firstName: command.contact.firstName,
          isTeamMember: false,
          isClass: true,
          guestFullName:
            `${command.contact.firstName} ${command.contact.lastName}`.trim(),
          businessName: business.name,
          serviceName: session.title,
          bookingRef,
          bookingDate,
          startTime: formatIsoInTimezone(session.startTime, timeZone, 'h:mm a'),
          endTime: formatIsoInTimezone(session.endTime, timeZone, 'h:mm a'),
          teamMemberName: provider
            ? `${provider.name.firstName} ${provider.name.lastName}`.trim()
            : '',
          price: session.cost / 100,
          currency: business.locationDetails.currency,
        },
      });
      if (!sent.ok) {
        this.logger.warn(
          `failed to send class booking confirmation email to ${email} for booking ${bookingRef}`,
        );
      }
    }

    try {
      await this.teamNotificationQueue.add('booking_created', {
        event: 'booking_created',
        businessId: business.id,
        actorUserId: null, // booked by a customer on the public page
        booking: {
          id: session.id,
          bookingId: bookingRef,
          bookingDate,
          bookingStartTime: session.startTime,
          bookingEndTime: session.endTime,
          serviceTitle: session.title,
          userId: session.userId,
          customerId: customer.id,
        },
      });
    } catch (cause) {
      this.logger.warn(
        `failed to queue team notification for class booking ${bookingRef}: ${String(cause)}`,
      );
    }
  }
}
