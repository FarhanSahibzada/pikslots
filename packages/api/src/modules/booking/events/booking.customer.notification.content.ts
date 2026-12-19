import type { BookingCustomerEvent } from '@pikslots/domain';
import { formatIsoInTimezone } from '@pikslots/datetime';
import type { BookingCustomerNotificationSnapshot } from 'src/shared/queue/jobs';

export interface BookingCustomerUpdateContent {
  subject: string;
  intro: string;
  previousServiceName: string;
  timeRange: string;
  previousTimeRange: string;
  previousTeamMemberName: string;
}

export interface BuildBookingCustomerUpdateInput {
  event: Exclude<BookingCustomerEvent, 'booking_created'>;
  booking: BookingCustomerNotificationSnapshot;
  previous?: BookingCustomerNotificationSnapshot;
  businessName: string;
  teamMemberName: string;
  previousTeamMemberName: string;
  timeZone: string;
}

export function formatCustomerTimeRange(
  booking: BookingCustomerNotificationSnapshot,
  timeZone: string,
): string {
  const date = formatCustomerDate(booking, timeZone);
  const start = formatIsoInTimezone(
    booking.bookingStartTime,
    timeZone,
    'h:mm a',
  );
  const end = formatIsoInTimezone(booking.bookingEndTime, timeZone, 'h:mm a');
  return `${date}, ${start} – ${end}`;
}

/** The booking's date where the business is, e.g. 2026-06-16. */
export function formatCustomerDate(
  booking: BookingCustomerNotificationSnapshot,
  timeZone: string,
): string {
  return formatIsoInTimezone(booking.bookingStartTime, timeZone, 'yyyy-MM-dd');
}

/** Subject, intro and the "was" values for a change or cancellation email. */
export function buildBookingCustomerUpdateContent(
  input: BuildBookingCustomerUpdateInput,
): BookingCustomerUpdateContent {
  const { event, booking, previous, businessName, timeZone } = input;
  const kind = booking.isClass ? 'class booking' : 'booking';
  const timeRange = formatCustomerTimeRange(booking, timeZone);

  if (event === 'booking_cancelled') {
    return {
      subject: `Your ${kind} has been cancelled — ${booking.bookingRef}`,
      intro: `Your ${kind} for ${booking.serviceTitle} at ${businessName} on ${timeRange} has been cancelled.`,
      previousServiceName: '',
      timeRange,
      previousTimeRange: '',
      previousTeamMemberName: '',
    };
  }

  const previousTimeRange = previous
    ? formatCustomerTimeRange(previous, timeZone)
    : '';
  const teamMemberChanged =
    !!previous &&
    previous.userId !== booking.userId &&
    input.previousTeamMemberName !== input.teamMemberName;

  return {
    subject: `Your ${kind} has changed — ${booking.bookingRef}`,
    intro: `${businessName} has made changes to your ${kind}. The new details are below.`,
    previousServiceName:
      previous && previous.serviceTitle !== booking.serviceTitle
        ? previous.serviceTitle
        : '',
    timeRange,
    previousTimeRange:
      previousTimeRange && previousTimeRange !== timeRange
        ? previousTimeRange
        : '',
    previousTeamMemberName: teamMemberChanged
      ? input.previousTeamMemberName
      : '',
  };
}
