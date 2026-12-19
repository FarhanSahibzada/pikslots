import type { TimeUnit, WeekDay } from '../types';

export interface StandardContactField {
  enabled: boolean;
  required: boolean;
}

export type CustomContactFieldType = 'text' | 'textarea' | 'checkbox' | 'switch' | 'select';

export interface CustomContactField {
  label: string;
  enabled: boolean;
  required: boolean;
  type: CustomContactFieldType;
  /** Only for `'select'`, in display order. */
  options?: string[];
}

/** An answer saved on a booking, with a copy of the field's label and type at booking time. */
export interface CustomFieldAnswer {
  label: string;
  type: CustomContactFieldType;
  /** `"true"` / `"false"` for a checkbox or switch. */
  value: string;
}

export interface BookingPolicies {
  leadTime: { unit: TimeUnit; value: number };
  scheduleWindow: { unit: TimeUnit; value: number };
  cancellationPolicy: { unit: TimeUnit; value: number } | null;
  bookingPolicyText: string;
  showPolicyOnBookingPage: boolean;
}

export interface BookingSetup {
  bookAppointmentSectionVisible: boolean;
  bookClassSectionVisible: boolean;
  aboutUsSectionVisible: boolean;
  ourTeamSectionVisible: boolean;
  servicesSectionVisible: boolean;
  classesSectionVisible: boolean;
  showFirstAvailable: boolean;
  skipTeamSelection: boolean;
  allowToBookMultipleServices: boolean;
  bypassTeamMemberSelection: boolean;
  customerLoginEnabled: boolean;
  customerLoginRequired: boolean;
  hidePikslotsBranding: boolean;
  accordionView: boolean;
  allowRescheduling: boolean;
  allowCancellations: boolean;
  showBookNewButton: boolean;
}

export interface BookingContactFields {
  name: StandardContactField;
  email: StandardContactField;
  phone: StandardContactField;
  address: StandardContactField;
  customFields: CustomContactField[];
}

export interface BookingCustomization {
  language: string;
  timeFormat: '12 hours' | '24 hours';
  weekStartsOn: WeekDay;
  showBookAnotherAppointmentButton: boolean;
  showServiceAndClassPrices: boolean;
  showServiceAndClassDuration: boolean;
  showBusinessHours: boolean;
  showLocalTime: boolean;
}

export interface BookingLabelOverrides {
  service: string;
  class: string;
  teamMember: string;
  city: string;
  state: string;
  postalCode: string;
  termsAndConditions: { label: string; link: string; requireTermsAcceptance: boolean };
  redirection: { label: string; link: string };
}
