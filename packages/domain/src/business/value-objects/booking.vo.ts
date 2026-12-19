import type { WeekDay } from '../../shared';
import type { TimeUnit } from '../types';

export interface StandardContactField {
  enabled: boolean;
  required: boolean;
}

export const CUSTOM_CONTACT_FIELD_TYPES = [
  'text',
  'textarea',
  'checkbox',
  'switch',
  'select',
] as const;

/** The component a custom contact field is shown with on the public booking page. */
export type CustomContactFieldType = (typeof CUSTOM_CONTACT_FIELD_TYPES)[number];

export interface CustomContactField {
  label: string;
  enabled: boolean;
  required: boolean;
  /** Fields saved before field types existed have none and are read as `'text'`. */
  type: CustomContactFieldType;
  /** The choices of a `'select'` field, in display order. Only set for `'select'`. */
  options?: string[];
}

/**
 * A customer's answer to one custom contact field, saved on the booking it was
 * given for. It keeps a copy of the field's label and type, so renaming or
 * removing the field later leaves past answers as they were.
 */
export interface CustomFieldAnswer {
  label: string;
  type: CustomContactFieldType;
  /** The text typed, the option chosen, or `"true"` / `"false"` for a checkbox or switch. */
  value: string;
}

export interface BookingPolicies {
  leadTime: {
    unit: TimeUnit;
    value: number;
  };
  scheduleWindow: {
    unit: TimeUnit;
    value: number;
  };
  cancellationPolicy: {
    unit: TimeUnit;
    value: number;
  } | null;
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
  termsAndConditions: {
    label: string;
    link: string;
    requireTermsAcceptance: boolean;
  };
  redirection: {
    label: string;
    link: string;
  };
}
