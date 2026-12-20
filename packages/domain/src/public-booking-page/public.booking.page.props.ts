import type {
  BookingContactFields,
  BusinessAnalytics,
  BookingCustomization,
  BookingLabelOverrides,
  BookingPolicies,
  BookingSetup,
  BrandApperanceDetails,
  BrandDetails,
  BusinessContactDetails,
  BusinessHours,
  BusinessLinks,
  LocationDetails,
} from '../business';

// _________PublicBookingPageProps__________________________________________

export interface Services {
  id: string;
  title: string;
  description: string;
  serviceAvatar: string;
  durationInMins: number;
  bufferTimeInMins: number;
  cost: number;
  isHiddenFromBookingPage: boolean;
  colorCode: string;
}

export interface ServiceGroups {
  id: string;
  name: string;
  services: Services[];
}

export interface BusinessDetails {
  id: string;
  name: string;
  slug: string;
  about: string;
  onlineBookingEnabled: boolean;
  brandDetail: BrandDetails;
  brandApperanceDetails: BrandApperanceDetails;
  bookingPolicies: BookingPolicies;
  locationDetails: LocationDetails;
  bookingSetup: BookingSetup;
  bookingContactFields: BookingContactFields;
  bookingCustomization: BookingCustomization;
  bookingLabelOverrides: BookingLabelOverrides;
  businessHours: BusinessHours;
  businessLinks: BusinessLinks;
  contactDetails: BusinessContactDetails;
  /** Only what the page needs to load the tracker: both fields are empty when analytics are off. */
  analytics: BusinessAnalytics;
}

export type ServicesDetails = {
  groups: ServiceGroups[];
  services: Services[];
};

export interface TeamMemberDetails {
  id: string;
  username: string;
  name: { firstName: string; lastName: string };
  avatarUrl: string | null;
  role: string;
  serviceIds: string[] | null;
}

/** A class as customers see it. Only classes with an upcoming session are listed. */
export interface PublicClass {
  id: string;
  title: string;
  description: string;
  images: string[];
  durationInMins: number;
  seats: number;
  cost: number;
  colorCode: string;
  isHiddenFromBookingPage: boolean;
}

export interface PublicClassGroup {
  id: string;
  name: string;
  classes: PublicClass[];
}

export type ClassesDetails = {
  groups: PublicClassGroup[];
  classes: PublicClass[];
};

/** One bookable run of a class. The guest list is never exposed. */
export interface PublicClassSession {
  id: string;
  startTime: string; // ISO 8601 UTC
  endTime: string; // ISO 8601 UTC
  cost: number;
  durationInMins: number;
  seats: number;
  seatsLeft: number;
  provider: {
    id: string;
    firstName: string;
    lastName: string;
    avatarUrl: string | null;
  };
}

export interface PublicClassWithSessions {
  class: PublicClass;
  sessions: PublicClassSession[];
}

export interface PublicBookingPage {
  business: BusinessDetails;
  services: ServicesDetails;
  classes: ClassesDetails;
  teamMembers: TeamMemberDetails[];
}
