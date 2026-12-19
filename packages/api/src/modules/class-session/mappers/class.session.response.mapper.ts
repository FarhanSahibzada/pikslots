import type { ClassSession, ClassSessionGuestSummary } from '@pikslots/domain';
import type {
  ClassSessionGuestResponse,
  ClassSessionResponse,
} from '@pikslots/shared';

export function toClassSessionResponse(
  session: ClassSession,
): ClassSessionResponse {
  return {
    id: session.id,
    sessionRef: session.sessionRef,
    businessId: session.businessId,
    classId: session.classId,
    userId: session.userId,
    title: session.title,
    colorCode: session.colorCode,
    cost: session.cost,
    durationInMins: session.durationInMins,
    seats: session.seats,
    guestCount: session.guestCount,
    customerIds: [...session.guestCustomerIds],
    startTime: session.startTime,
    endTime: session.endTime,
    label: session.label,
    notes: session.notes,
    videoLink: session.videoLink,
  };
}

export function toClassSessionGuestResponse(
  guest: ClassSessionGuestSummary,
): ClassSessionGuestResponse {
  return {
    customerId: guest.customerId,
    bookingRef: guest.bookingRef,
    firstName: guest.fullName.firstName,
    lastName: guest.fullName.lastName,
    email: guest.email,
    profileImageUrl: guest.profileImageUrl,
    customFieldAnswers: guest.customFieldAnswers,
  };
}
