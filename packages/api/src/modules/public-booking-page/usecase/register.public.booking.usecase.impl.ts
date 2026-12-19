import { InjectQueue } from '@nestjs/bullmq';
import { Inject, Injectable, Logger } from '@nestjs/common';
import {
  Booking,
  BookingConflictError,
  type BookingRepository,
  type BookingTeamEvent,
  type CustomerRepository,
  err,
  IBusinessRepository,
  IBookingRepository,
  ICustomerRepository,
  IServiceRepository,
  IUserRepository,
  type BusinessRepository,
  type InfrastructureError,
  type OnlineBookingDisabledError,
  type RegisterPublicBookingCommand,
  type RegisterPublicBookingError,
  type RegisterPublicBookingUseCase,
  ok,
  type Result,
  type ServiceNotFoundError,
  type ServiceRepository,
  type UnauthorizedError,
  type UserRepository,
} from '@pikslots/domain';
import { formatIsoInTimezone } from '@pikslots/datetime';
import { Queue } from 'bullmq';
import { v7 as uuidv7 } from 'uuid';
import { BOOKING_TEAM_NOTIFICATION_QUEUE } from 'src/shared/queue/jobs/pikslot.events';
import {
  toBookingTeamNotificationSnapshot,
  type BookingTeamNotificationJobData,
} from 'src/shared/queue/jobs';
import { findOrCreatePublicCustomer } from './find.or.create.public.customer';
import {
  PikslotEmailService,
  type EmailTemplateContextMap,
} from 'src/shared/email/pikslot.email.service';

@Injectable()
export class RegisterPublicBookingUseCaseImpl implements RegisterPublicBookingUseCase {
  private readonly logger: Logger = new Logger(
    RegisterPublicBookingUseCaseImpl.name,
  );

  constructor(
    @Inject(IBookingRepository)
    private readonly bookingRepository: BookingRepository,
    @Inject(ICustomerRepository)
    private readonly customerRepository: CustomerRepository,
    @Inject(IServiceRepository)
    private readonly serviceRepository: ServiceRepository,
    @Inject(IUserRepository)
    private readonly userRepository: UserRepository,
    @Inject(IBusinessRepository)
    private readonly businessRepository: BusinessRepository,
    private readonly emailService: PikslotEmailService,
    @InjectQueue(BOOKING_TEAM_NOTIFICATION_QUEUE)
    private readonly teamNotificationQueue: Queue<
      BookingTeamNotificationJobData,
      void,
      BookingTeamEvent
    >,
  ) {}

  async execute(
    command: RegisterPublicBookingCommand,
  ): Promise<Result<Booking, RegisterPublicBookingError>> {
    // Checked first so a business that is not taking online bookings never
    // gets a customer record or a booking written for it.
    const businessResult = await this.businessRepository.findById(
      command.businessId,
    );
    if (!businessResult.ok)
      return err(businessResult.error as InfrastructureError);
    if (!businessResult.value)
      return err({
        kind: 'infrastructure',
        message: 'something went wrong!!',
        cause: 'business not found',
        timestamp: new Date(),
      });

    const business = businessResult.value;

    if (!business.onlineBookingEnabled) {
      return err<OnlineBookingDisabledError>({
        kind: 'online_booking_disabled',
        businessId: business.id,
        message: 'This business is not accepting online bookings',
        timestamp: new Date(),
      });
    }

    const serviceResult = await this.serviceRepository.findById(
      command.serviceId,
    );
    if (!serviceResult.ok) return err(serviceResult.error);

    const service = serviceResult.value;
    if (!service || service.businessId !== command.businessId) {
      return err<ServiceNotFoundError>({
        kind: 'service_not_found',
        by: 'id',
        value: command.serviceId,
        message: 'Service not found',
        timestamp: new Date(),
      });
    }

    const userResult = await this.userRepository.findById(command.userId);

    if (!userResult.ok) {
      return err(userResult.error as InfrastructureError);
    }

    const user = userResult.value;
    if (!user || user.businessId !== command.businessId) {
      return err<UnauthorizedError>({
        kind: 'unauthorized',
        message: 'Cannot assign booking to this team member',
        timestamp: new Date(),
      });
    }

    const customerResult = await findOrCreatePublicCustomer(
      this.customerRepository,
      command.businessId,
      command.contact,
    );

    if (!customerResult.ok) return err(customerResult.error);

    const customer = customerResult.value;

    const conflict = await this.bookingRepository.hasConflict(
      command.businessId,
      command.bookingStartTime,
      command.bookingEndTime,
    );

    if (!conflict.ok) return err(conflict.error);

    if (conflict.value) {
      return err<BookingConflictError>({
        kind: 'booking_conflict',
        message: 'A booking already exists for this time slot',
        timestamp: new Date(),
        startTime: command.bookingStartTime,
        endTime: command.bookingEndTime,
      });
    }

    const id = uuidv7();
    const booking = Booking.create({
      id,
      bookingId: Booking.createUniqueBookingId(id),
      bookingDate: command.bookingDate,
      bookingStartTime: command.bookingStartTime,
      bookingEndTime: command.bookingEndTime,
      businessId: command.businessId,
      serviceId: command.serviceId,
      userId: command.userId,
      serviceSnapshot: {
        title: service.title,
        durationInMins: service.durationInMins,
        cost: service.cost,
        colorCode: service.colorCode,
      },
      customerId: customer.id,
      createdBy: customer.id,
      label: 'confirmed',
      notes: null,
    });

    const saved = await this.bookingRepository.save(booking);
    if (!saved.ok) return err(saved.error);

    const shared: Omit<
      EmailTemplateContextMap['booking-confirmation'],
      'firstName' | 'isTeamMember'
    > = {
      businessName: business.name,
      serviceName: service.title,
      bookingRef: booking.bookingId,
      bookingDate: command.bookingDate,
      startTime: formatIsoInTimezone(
        booking.bookingStartTime,
        business.locationDetails.timeZone,
        'h:mm a',
      ),
      endTime: formatIsoInTimezone(
        booking.bookingEndTime,
        business.locationDetails.timeZone,
        'h:mm a',
      ),
      teamMemberName: `${user.name.firstName} ${user.name.lastName}`.trim(),
      guestFullName:
        `${command.contact.firstName} ${command.contact.lastName}`.trim(),
      price: booking.serviceSnapshot.cost / 100,
      currency: business.locationDetails.currency,
    };

    const customerEmail = command.contact.email;
    if (customerEmail) {
      await this.sendBookingConfirmationEmail(
        customerEmail,
        command.contact.firstName,
        false,
        shared,
        booking.bookingId,
      );
    }

    await this.teamNotificationQueue.add('booking_created', {
      event: 'booking_created',
      businessId: booking.businessId,
      actorUserId: null, // booked by a customer on the public page
      booking: toBookingTeamNotificationSnapshot(booking),
    });

    return ok(booking);
  }

  private async sendBookingConfirmationEmail(
    to: string,
    firstName: string,
    isTeamMember: boolean,
    shared: Omit<
      EmailTemplateContextMap['booking-confirmation'],
      'firstName' | 'isTeamMember'
    >,
    bookingId: string,
  ): Promise<void> {
    const result = await this.emailService.sendEmail({
      to,
      subject: isTeamMember
        ? `New booking confirmed — ${bookingId}`
        : `Your booking is confirmed — ${bookingId}`,
      template: 'booking-confirmation',
      context: {
        firstName,
        isTeamMember,
        ...shared,
      },
    });

    if (!result.ok) {
      this.logger.warn(
        `failed to send booking confirmation email to ${to} for booking id ${bookingId}`,
      );
    }
  }
}
