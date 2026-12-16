import type { ErrorShape } from '../../shared';

export type PublicBookingPageDetailsNotFound = ErrorShape & {
  kind: 'booking_page_not_found';
  by: 'businessSlug';
  value: string;
};

/** The business has switched off online booking, so its public page takes no bookings. */
export type OnlineBookingDisabledError = ErrorShape & {
  kind: 'online_booking_disabled';
  businessId: string;
};
