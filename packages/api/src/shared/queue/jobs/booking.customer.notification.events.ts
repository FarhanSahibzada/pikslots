import type { Booking, BookingCustomerEvent } from '@pikslots/domain';
import { Job } from 'bullmq';

// ── Job payload ───────────────────────────────────────────────────────────────
// Snapshotted for the same reasons as the team notification: a cancelled
// booking is soft-deleted, and a change email shows the previous time.

export interface BookingCustomerNotificationSnapshot {
  bookingRef: string; // what the customer sees, e.g. BK3KX9M2P
  // no bookingDate: it is read back from the database as a full timestamp, so
  // the email takes the date from bookingStartTime in the business's time zone
  bookingStartTime: string; // ISO 8601 UTC
  bookingEndTime: string; // ISO 8601 UTC
  serviceTitle: string; // service or class title
  price: number; // minor units (cents)
  userId: string | null; // assigned team member or class provider
  customerId: string;
  isClass: boolean; // a seat in a class session rather than a service appointment
}

/** Who to write to instead of the customer's saved details. Public bookings pass what the guest typed. */
export interface BookingCustomerNotificationRecipient {
  email: string;
  firstName: string;
  lastName: string;
}

export interface BookingCustomerNotificationJobData {
  event: BookingCustomerEvent;
  businessId: string;
  booking: BookingCustomerNotificationSnapshot;
  previous?: BookingCustomerNotificationSnapshot; // only for booking_updated
  recipient?: BookingCustomerNotificationRecipient;
}

export type BookingCustomerNotificationJob = Job<
  BookingCustomerNotificationJobData,
  void,
  BookingCustomerEvent
>;

export function toBookingCustomerNotificationSnapshot(
  booking: Booking,
): BookingCustomerNotificationSnapshot {
  return {
    bookingRef: booking.bookingId,
    bookingStartTime: booking.bookingStartTime,
    bookingEndTime: booking.bookingEndTime,
    serviceTitle: booking.serviceSnapshot.title,
    price: booking.serviceSnapshot.cost,
    userId: booking.userId,
    customerId: booking.customerId,
    isClass: false,
  };
}
