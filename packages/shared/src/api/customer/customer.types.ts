import type { CustomFieldAnswer } from '../business/value-objects';

// --- Shared sub-types ---

export type CustomerSocialLinks = Record<string, string>;

// --- Requests ---

export interface RegisterCustomerInput {
  firstName: string;
  lastName: string;
  profileImageUrl: string | null;
  email: string | null;
  additionalEmail: string | null;
  primaryPhone: string | null;
  additionalPhone: string | null;
  company: string | null;
  country: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  zipCode: string | null;
  notes: string | null;
  customerSocialLinks: CustomerSocialLinks;
  additionalFields?: Record<string, string> | null;
  businessId: string;
}

export interface EditCustomerInput {
  id: string;
  firstName: string;
  lastName: string;
  profileImageUrl: string | null;
  email: string | null;
  additionalEmail: string | null;
  primaryPhone: string | null;
  additionalPhone: string | null;
  company: string | null;
  country: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  zipCode: string | null;
  notes: string | null;
  customerSocialLinks: CustomerSocialLinks;
  businessId: string;
}

export interface DebounceCustomerSearchByBusinessRequest {
  searchString: string;
}

// --- Responses ---
export interface PartialCustomerResponse {
  id: string;
  firstName: string;
  lastName: string;
  email: string | null;
  profileImageUrl: string | null;
}

export interface FullCustomerResponse {
  id: string;
  firstName: string;
  lastName: string;
  profileImageUrl: string | null;
  email: string | null;
  additionalEmail: string | null;
  primaryPhone: string | null;
  additionalPhone: string | null;
  company: string | null;
  country: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  zipCode: string | null;
  notes: string | null;
  customerSocialLinks: CustomerSocialLinks;
  additionalFields: Record<string, string> | null;
  businessId: string;
}

export interface RegisterCustomerResponse {
  message: 'success';
  id: string;
}

export type FindAllCustomersByBusinessResponse = PartialCustomerResponse[];

export type DebounceCustomerSearchByBusinessResponse = PartialCustomerResponse[];

export interface EditCustomerResponse {
  message: 'success';
}

export interface DeleteCustomerResponse {
  message: 'success';
}

export type FindCustomerByIdResponse = FullCustomerResponse;

export interface UpdateCustomerProfileImageInput {
  profileImageKey: string;
}

export interface UpdateCustomerProfileImageResponse {
  message: 'success';
}

/**
 * The custom field answers of the customer's most recently made booking that
 * has any, or null when there is none.
 */
export type FindLatestBookingAnswersResponse = {
  /** The appointment's booking reference, or the guest's own reference on a class session. */
  bookingRef: string;
  /** The service or class title at booking time. */
  title: string;
  /** When the appointment or class session starts, ISO 8601 UTC. */
  startTime: string;
  answers: CustomFieldAnswer[];
} | null;
