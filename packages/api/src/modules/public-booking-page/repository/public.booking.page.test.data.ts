import type {
  BusinessDetails,
  PublicClass,
  Services,
  TeamMemberDetails,
} from '@pikslots/domain';

// ── Fixture data ─────────────────────────────────────────────────────────────
// NOTE: nested business sub-types (BrandDetails, BookingPolicies, BookingSetup,
// etc.) are stubbed with minimal fields and cast via `unknown` since their full
// shapes weren't available when these fixtures were written. If any use case
// under test actually reads fields beyond what's stubbed here, add them to the
// relevant object below rather than casting around it again.

export const PUBLIC_BOOKING_PAGE_BUSINESS_TEST_DATA: (BusinessDetails & {
  isDeleted: boolean; // internal-only flag used by the fake repo, not part of BusinessDetails itself
})[] = [
  {
    id: 'business-1',
    name: 'Glow Hair Studio',
    slug: 'glow-hair-studio',
    about: 'A full-service hair and beauty studio.',
    onlineBookingEnabled: true,
    brandDetail: {
      logoUrl: 'https://example.com/logo-1.png',
      primaryColor: '#FF6F61',
    } as unknown as BusinessDetails['brandDetail'],
    brandApperanceDetails: {
      fontFamily: 'Inter',
      theme: 'light',
    } as unknown as BusinessDetails['brandApperanceDetails'],
    bookingPolicies: {
      cancellationWindowHours: 24,
      requiresDeposit: false,
      leadTime: { unit: 'hours', value: 1 },
      scheduleWindow: { unit: 'days', value: 30 },
    } as unknown as BusinessDetails['bookingPolicies'],
    locationDetails: {
      address: '123 Main St',
      city: 'Karachi',
      country: 'PK',
      timeZone: 'Asia/Karachi',
      currency: 'PKR',
    } as unknown as BusinessDetails['locationDetails'],
    bookingSetup: {
      allowOnlineBooking: true,
      bufferBetweenBookingsMins: 10,
      classesSectionVisible: true,
    } as unknown as BusinessDetails['bookingSetup'],
    bookingContactFields: {
      requireEmail: true,
      requirePhone: true,
    } as unknown as BusinessDetails['bookingContactFields'],
    bookingCustomization: {
      confirmationMessage: 'See you soon!',
    } as unknown as BusinessDetails['bookingCustomization'],
    bookingLabelOverrides: {
      serviceLabel: 'Treatment',
    } as unknown as BusinessDetails['bookingLabelOverrides'],
    businessHours: {
      monday: { open: '09:00', close: '18:00' },
    } as unknown as BusinessDetails['businessHours'],
    businessLinks: {
      website: 'https://glowhairstudio.example.com',
    } as unknown as BusinessDetails['businessLinks'],
    analytics: { umami: { websiteId: '', scriptUrl: '' } },
    contactDetails: {
      primaryEmail: 'contact@glowhairstudio.example.com',
      primaryPhone: { countryCode: '+92', number: '3001234567' },
      additionalEmails: [],
      additionalPhones: [],
    },
    isDeleted: false,
  },
  {
    id: 'business-2',
    name: 'Zen Spa & Wellness',
    slug: 'zen-spa-wellness',
    about: 'Relaxation and wellness treatments.',
    onlineBookingEnabled: true,
    brandDetail: {
      logoUrl: 'https://example.com/logo-2.png',
      primaryColor: '#4CAF93',
    } as unknown as BusinessDetails['brandDetail'],
    brandApperanceDetails: {
      fontFamily: 'Lora',
      theme: 'dark',
    } as unknown as BusinessDetails['brandApperanceDetails'],
    bookingPolicies: {
      cancellationWindowHours: 48,
      requiresDeposit: true,
    } as unknown as BusinessDetails['bookingPolicies'],
    locationDetails: {
      address: '456 Ocean Rd',
      city: 'Karachi',
      country: 'PK',
    } as unknown as BusinessDetails['locationDetails'],
    bookingSetup: {
      allowOnlineBooking: true,
      bufferBetweenBookingsMins: 15,
    } as unknown as BusinessDetails['bookingSetup'],
    bookingContactFields: {
      requireEmail: true,
      requirePhone: false,
    } as unknown as BusinessDetails['bookingContactFields'],
    bookingCustomization: {
      confirmationMessage: 'Thank you for booking with us.',
    } as unknown as BusinessDetails['bookingCustomization'],
    bookingLabelOverrides: {
      serviceLabel: 'Session',
    } as unknown as BusinessDetails['bookingLabelOverrides'],
    businessHours: {
      monday: { open: '10:00', close: '20:00' },
    } as unknown as BusinessDetails['businessHours'],
    businessLinks: {
      website: 'https://zenspa.example.com',
    } as unknown as BusinessDetails['businessLinks'],
    analytics: { umami: { websiteId: '', scriptUrl: '' } },
    contactDetails: {
      primaryEmail: 'contact@zenspa.example.com',
      primaryPhone: { countryCode: '+92', number: '3007654321' },
      additionalEmails: [],
      additionalPhones: [],
    },
    isDeleted: false,
  },
  {
    id: 'business-3',
    name: 'Retired Salon',
    slug: 'retired-salon',
    about: 'No longer operating.',
    onlineBookingEnabled: true,
    brandDetail: {} as unknown as BusinessDetails['brandDetail'],
    brandApperanceDetails:
      {} as unknown as BusinessDetails['brandApperanceDetails'],
    bookingPolicies: {} as unknown as BusinessDetails['bookingPolicies'],
    locationDetails: {} as unknown as BusinessDetails['locationDetails'],
    bookingSetup: {} as unknown as BusinessDetails['bookingSetup'],
    bookingContactFields:
      {} as unknown as BusinessDetails['bookingContactFields'],
    bookingCustomization:
      {} as unknown as BusinessDetails['bookingCustomization'],
    bookingLabelOverrides:
      {} as unknown as BusinessDetails['bookingLabelOverrides'],
    businessHours: {} as unknown as BusinessDetails['businessHours'],
    businessLinks: {} as unknown as BusinessDetails['businessLinks'],
    analytics: { umami: { websiteId: '', scriptUrl: '' } },
    contactDetails: {} as unknown as BusinessDetails['contactDetails'],
    // soft-deleted — proves findBusinessDetailsByBusinessSlug excludes it
    isDeleted: true,
  },
];

export const PUBLIC_BOOKING_PAGE_SERVICES_TEST_DATA: (Services & {
  businessId: string;
  isDeleted: boolean;
})[] = [
  {
    id: 'service-haircut-1',
    businessId: 'business-1',
    title: 'Haircut',
    description: 'Classic haircut and style.',
    serviceAvatar: 'https://example.com/haircut.png',
    durationInMins: 30,
    bufferTimeInMins: 5,
    cost: 2500,
    isHiddenFromBookingPage: false,
    colorCode: '#FFAA00',
    isDeleted: false,
  },
  {
    id: 'service-color-1',
    businessId: 'business-1',
    title: 'Hair Coloring',
    description: 'Full hair color service.',
    serviceAvatar: 'https://example.com/color.png',
    durationInMins: 90,
    bufferTimeInMins: 15,
    cost: 6000,
    isHiddenFromBookingPage: false,
    colorCode: '#AA00FF',
    isDeleted: false,
  },
  {
    id: 'service-hidden-1',
    businessId: 'business-1',
    title: 'VIP Consultation',
    description: 'Hidden from the public booking page.',
    serviceAvatar: 'https://example.com/vip.png',
    durationInMins: 15,
    bufferTimeInMins: 0,
    cost: 0,
    isHiddenFromBookingPage: true,
    colorCode: '#000000',
    isDeleted: false,
  },
  {
    id: 'service-massage-1',
    businessId: 'business-2',
    title: 'Swedish Massage',
    description: '60-minute relaxation massage.',
    serviceAvatar: 'https://example.com/massage.png',
    durationInMins: 60,
    bufferTimeInMins: 10,
    cost: 5000,
    isHiddenFromBookingPage: false,
    colorCode: '#00AAAA',
    isDeleted: false,
  },
  {
    id: 'service-retired-1',
    businessId: 'business-1',
    title: 'Discontinued Perm',
    description: 'No longer offered.',
    serviceAvatar: 'https://example.com/perm.png',
    durationInMins: 45,
    bufferTimeInMins: 5,
    cost: 3000,
    isHiddenFromBookingPage: false,
    colorCode: '#888888',
    // soft-deleted — proves findAllServiceDetailsByBusinessId excludes it
    isDeleted: true,
  },
];

export const PUBLIC_BOOKING_PAGE_SERVICE_GROUPS_TEST_DATA: {
  id: string;
  name: string;
  businessId: string;
  isDeleted: boolean;
}[] = [
  {
    id: 'sg-hair',
    name: 'Hair Services',
    businessId: 'business-1',
    isDeleted: false,
  },
  {
    id: 'sg-color',
    name: 'Color Services',
    businessId: 'business-1',
    isDeleted: false,
  },
  {
    id: 'sg-massage',
    name: 'Massage Services',
    businessId: 'business-2',
    isDeleted: false,
  },
  {
    id: 'sg-retired',
    name: 'Retired Group',
    businessId: 'business-1',
    // soft-deleted — proves findAllServiceGroupDetailsByBusinessId excludes it
    isDeleted: true,
  },
];

export const PUBLIC_BOOKING_PAGE_SERVICE_GROUP_ASSIGNMENTS_TEST_DATA: {
  id: string;
  serviceId: string;
  serviceGroupId: string;
  businessId: string;
}[] = [
  {
    id: 'sga-1',
    serviceId: 'service-haircut-1',
    serviceGroupId: 'sg-hair',
    businessId: 'business-1',
  },
  {
    id: 'sga-2',
    serviceId: 'service-color-1',
    serviceGroupId: 'sg-color',
    businessId: 'business-1',
  },
  {
    id: 'sga-3',
    serviceId: 'service-massage-1',
    serviceGroupId: 'sg-massage',
    businessId: 'business-2',
  },
  // NOTE: no is_deleted filter on this table in the real repo — this
  // assignment references a soft-deleted service on purpose, to prove the
  // fake mirrors that (does NOT filter it out).
  {
    id: 'sga-4',
    serviceId: 'service-retired-1',
    serviceGroupId: 'sg-retired',
    businessId: 'business-1',
  },
];

export const PUBLIC_BOOKING_PAGE_TEAM_MEMBERS_TEST_DATA: (TeamMemberDetails & {
  businessId: string;
  isDeleted: boolean;
})[] = [
  {
    id: 'user-stylist-1',
    username: 'amina',
    businessId: 'business-1',
    name: { firstName: 'Amina', lastName: 'Khan' },
    avatarUrl: 'https://example.com/avatar-1.png',
    role: 'Standard',
    serviceIds: ['service-haircut-1', 'service-color-1'],
    isDeleted: false,
  },
  {
    id: 'user-owner-1',
    username: 'bilal',
    businessId: 'business-1',
    name: { firstName: 'Bilal', lastName: 'Ahmed' },
    avatarUrl: null,
    role: 'Business Owner',
    serviceIds: null,
    isDeleted: false,
  },
  {
    id: 'user-masseuse-1',
    username: 'sara',
    businessId: 'business-2',
    name: { firstName: 'Sara', lastName: 'Yousuf' },
    avatarUrl: 'https://example.com/avatar-3.png',
    role: 'Standard',
    serviceIds: ['service-massage-1'],
    isDeleted: false,
  },
  {
    id: 'user-former-1',
    username: 'former',
    businessId: 'business-1',
    name: { firstName: 'Former', lastName: 'Employee' },
    avatarUrl: null,
    role: 'Standard',
    serviceIds: [],
    // soft-deleted — proves findAllTeamMembersByBusinessId excludes it
    isDeleted: true,
  },
];

export const PUBLIC_BOOKING_PAGE_SERVICE_USER_ASSIGNMENTS_TEST_DATA: {
  id: string;
  serviceId: string;
  userId: string;
  businessId: string;
}[] = [
  {
    id: 'sua-1',
    serviceId: 'service-haircut-1',
    userId: 'user-stylist-1',
    businessId: 'business-1',
  },
  {
    id: 'sua-2',
    serviceId: 'service-color-1',
    userId: 'user-stylist-1',
    businessId: 'business-1',
  },
  {
    id: 'sua-3',
    serviceId: 'service-massage-1',
    userId: 'user-masseuse-1',
    businessId: 'business-2',
  },
  // NOTE: no is_deleted filter on this table either — references a
  // soft-deleted team member on purpose, to prove the fake mirrors that.
  {
    id: 'sua-4',
    serviceId: 'service-haircut-1',
    userId: 'user-former-1',
    businessId: 'business-1',
  },
];

// ── Classes ──────────────────────────────────────────────────────────────────
// Session times are relative to when the tests run, so "upcoming" stays true.

const hoursFromNow = (hours: number): string =>
  new Date(Date.now() + hours * 60 * 60 * 1000).toISOString();

export const PUBLIC_BOOKING_PAGE_CLASSES_TEST_DATA: (PublicClass & {
  businessId: string;
  isDeleted: boolean;
})[] = [
  {
    id: 'class-yoga-1',
    businessId: 'business-1',
    title: 'Morning Yoga',
    description: 'Gentle flow for all levels.',
    images: [],
    durationInMins: 60,
    seats: 10,
    cost: 2500,
    colorCode: '#0d9488',
    isHiddenFromBookingPage: false,
    isDeleted: false,
  },
  {
    id: 'class-pilates-1',
    businessId: 'business-1',
    title: 'Pilates',
    description: 'Core strength.',
    images: [],
    durationInMins: 45,
    seats: 2,
    cost: 3000,
    colorCode: '#7c3aed',
    isHiddenFromBookingPage: false,
    isDeleted: false,
  },
  {
    // hidden from the page, but its direct link still books
    id: 'class-private-1',
    businessId: 'business-1',
    title: 'Private Workshop',
    description: 'Invite only.',
    images: [],
    durationInMins: 90,
    seats: 4,
    cost: 0,
    colorCode: '#f97316',
    isHiddenFromBookingPage: true,
    isDeleted: false,
  },
  {
    // no upcoming sessions, so not listed
    id: 'class-dance-1',
    businessId: 'business-1',
    title: 'Dance',
    description: 'Salsa basics.',
    images: [],
    durationInMins: 60,
    seats: 12,
    cost: 1500,
    colorCode: '#e11d48',
    isHiddenFromBookingPage: false,
    isDeleted: false,
  },
  {
    id: 'class-deleted-1',
    businessId: 'business-1',
    title: 'Old Class',
    description: '',
    images: [],
    durationInMins: 60,
    seats: 5,
    cost: 0,
    colorCode: '#000000',
    isHiddenFromBookingPage: false,
    isDeleted: true,
  },
];

export const PUBLIC_BOOKING_PAGE_CLASS_GROUPS_TEST_DATA: {
  id: string;
  name: string;
  businessId: string;
  isDeleted: boolean;
}[] = [
  {
    id: 'class-group-fitness-1',
    name: 'Fitness',
    businessId: 'business-1',
    isDeleted: false,
  },
];

export const PUBLIC_BOOKING_PAGE_CLASS_GROUP_ASSIGNMENTS_TEST_DATA: {
  classId: string;
  classGroupId: string;
  businessId: string;
  isDeleted: boolean;
}[] = [
  {
    classId: 'class-pilates-1',
    classGroupId: 'class-group-fitness-1',
    businessId: 'business-1',
    isDeleted: false,
  },
];

export const PUBLIC_BOOKING_PAGE_CLASS_SESSIONS_TEST_DATA: {
  id: string;
  classId: string;
  businessId: string;
  startTime: string;
  endTime: string;
  cost: number;
  durationInMins: number;
  seats: number;
  guestCount: number;
  provider: {
    id: string;
    firstName: string;
    lastName: string;
    avatarUrl: string | null;
  };
  isDeleted: boolean;
}[] = [
  {
    id: 'session-yoga-tomorrow',
    classId: 'class-yoga-1',
    businessId: 'business-1',
    startTime: hoursFromNow(24),
    endTime: hoursFromNow(25),
    cost: 2500,
    durationInMins: 60,
    seats: 10,
    guestCount: 3,
    provider: {
      id: 'user-stylist-1',
      firstName: 'Amina',
      lastName: 'Khan',
      avatarUrl: null,
    },
    isDeleted: false,
  },
  {
    // inside the 1 hour lead time, so not bookable
    id: 'session-yoga-too-soon',
    classId: 'class-yoga-1',
    businessId: 'business-1',
    startTime: hoursFromNow(0.5),
    endTime: hoursFromNow(1.5),
    cost: 2500,
    durationInMins: 60,
    seats: 10,
    guestCount: 0,
    provider: {
      id: 'user-stylist-1',
      firstName: 'Amina',
      lastName: 'Khan',
      avatarUrl: null,
    },
    isDeleted: false,
  },
  {
    // past the 30 day scheduling window
    id: 'session-yoga-too-far',
    classId: 'class-yoga-1',
    businessId: 'business-1',
    startTime: hoursFromNow(24 * 40),
    endTime: hoursFromNow(24 * 40 + 1),
    cost: 2500,
    durationInMins: 60,
    seats: 10,
    guestCount: 0,
    provider: {
      id: 'user-stylist-1',
      firstName: 'Amina',
      lastName: 'Khan',
      avatarUrl: null,
    },
    isDeleted: false,
  },
  {
    id: 'session-pilates-full',
    classId: 'class-pilates-1',
    businessId: 'business-1',
    startTime: hoursFromNow(48),
    endTime: hoursFromNow(48.75),
    cost: 3000,
    durationInMins: 45,
    seats: 2,
    guestCount: 2,
    provider: {
      id: 'user-stylist-1',
      firstName: 'Amina',
      lastName: 'Khan',
      avatarUrl: null,
    },
    isDeleted: false,
  },
  {
    id: 'session-private-1',
    classId: 'class-private-1',
    businessId: 'business-1',
    startTime: hoursFromNow(72),
    endTime: hoursFromNow(73.5),
    cost: 0,
    durationInMins: 90,
    seats: 4,
    guestCount: 0,
    provider: {
      id: 'user-stylist-1',
      firstName: 'Amina',
      lastName: 'Khan',
      avatarUrl: null,
    },
    isDeleted: false,
  },
  {
    id: 'session-dance-deleted',
    classId: 'class-dance-1',
    businessId: 'business-1',
    startTime: hoursFromNow(24),
    endTime: hoursFromNow(25),
    cost: 1500,
    durationInMins: 60,
    seats: 12,
    guestCount: 0,
    provider: {
      id: 'user-stylist-1',
      firstName: 'Amina',
      lastName: 'Khan',
      avatarUrl: null,
    },
    isDeleted: true,
  },
];
