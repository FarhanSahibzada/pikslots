import type { CustomFieldAnswer } from '../business/value-objects';

// --- Requests ---

export interface RegisterClassSessionRequest {
  businessId: string;
  classId: string;
  userId: string; // provider
  startTime: string; // ISO 8601 UTC
  endTime: string; // ISO 8601 UTC
  cost: number;
  durationInMins: number;
  seats: number;
  customerIds: string[];
  label?: string;
  notes?: string;
  videoLink?: string;
}

/** The class can't be changed on an existing session. */
export interface EditClassSessionRequest {
  userId: string;
  startTime: string;
  endTime: string;
  cost: number;
  durationInMins: number;
  seats: number;
  customerIds: string[];
  label?: string | null;
  notes?: string | null;
  videoLink?: string | null;
}

export interface FindClassSessionsByBusinessQuery {
  startDateTime: string; // ISO 8601
  endDateTime: string; // ISO 8601
  userId?: string;
}

// --- Responses ---

export interface ClassSessionResponse {
  id: string;
  sessionRef: string;
  businessId: string;
  classId: string | null;
  userId: string;
  title: string;
  colorCode: string;
  cost: number;
  durationInMins: number;
  seats: number;
  guestCount: number;
  customerIds: string[];
  startTime: string;
  endTime: string;
  label: string | null;
  notes: string | null;
  videoLink: string | null;
}

export interface ClassSessionGuestResponse {
  customerId: string;
  bookingRef: string; // the guest's own booking reference, e.g. "BK3KX9M2P"
  firstName: string;
  lastName: string;
  email: string | null;
  profileImageUrl: string | null;
  /** The guest's answers to the custom fields, when booked online. Empty for guests added by staff. */
  customFieldAnswers: CustomFieldAnswer[];
}

export interface ClassSessionWithGuestsResponse extends ClassSessionResponse {
  guests: ClassSessionGuestResponse[];
}

export interface RegisterClassSessionResponse {
  message: 'success';
  id: string;
  sessionRef: string;
}

export type FindClassSessionsByBusinessResponse = ClassSessionResponse[];
export type FindClassSessionsByCustomerResponse = ClassSessionResponse[];
export type FindClassSessionByIdResponse = ClassSessionWithGuestsResponse;

export interface EditClassSessionResponse {
  message: 'success';
}

export interface DeleteClassSessionResponse {
  message: 'success';
}

/** Body of a 409 seats_exceeded error, so the UI can offer to raise seats. */
export interface SeatsExceededErrorDetails {
  guests: number;
  seats: number;
}
