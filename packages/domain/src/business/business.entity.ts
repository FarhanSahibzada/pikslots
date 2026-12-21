import type { WeekDay } from '../shared';
import type {
  BusinessStatus,
  BusinessIndustry,
  SubscriptionPlan,
  SubscriptionStatus,
  SupportedCurrencies,
  BrandButtonShape,
  BrandTheme,
  TimeUnit,
} from './types/';
import type { BrandDetails, BrandApperanceDetails, CustomContactField } from './value-objects';
import type { LocationDetails } from './value-objects';
import type {
  BookingPolicies,
  BookingSetup,
  BookingContactFields,
  BookingCustomization,
  BookingLabelOverrides,
} from './value-objects';
import type { BusinessHours } from './value-objects';
import type {
  BusinessTeamNotifications,
  BusinessCustomerNotifications,
  BusinessNotificationCustomization,
} from './value-objects';
import type { BusinessLinks } from './value-objects';
import type { BookingCustomerEvent, BookingTeamEvent } from '../notification';
import type { UserRole } from '../user/types';
import type { BusinessContactDetails } from './value-objects';
import type { BusinessAnalytics, BusinessReviewSettings } from './value-objects';
import { DEFAULT_BUSINESS_ANALYTICS } from './value-objects/analytics.vo';
import { DEFAULT_BUSINESS_REVIEW_SETTINGS } from './value-objects/reviews.vo';

// ── Props ─────────────────────────────────────────────────────────────────────

export interface BusinessProps {
  readonly id: string;
  readonly ownerId: string; // references User.id (businessOwner role)
  readonly name: string;
  readonly slug: string; // unique, URL-friendly tenant identifier e.g. "joes-barbershop"
  readonly industry: BusinessIndustry;
  readonly about: string;
  readonly appearInSearchResults: boolean;
  /** When off, the public booking page shows contact details only and rejects new bookings */
  readonly onlineBookingEnabled: boolean;
  readonly status: BusinessStatus;
  readonly suspendedReason: string | null;

  // settings
  readonly brandDetail: BrandDetails;
  readonly brandApperanceDetails: BrandApperanceDetails;
  readonly locationDetails: LocationDetails;
  readonly bookingPolicies: BookingPolicies;
  readonly bookingSetup: BookingSetup;
  readonly bookingContactFields: BookingContactFields;
  readonly bookingCustomization: BookingCustomization;
  readonly bookingLabelOverrides: BookingLabelOverrides;

  // notifications
  readonly teamNotifications: BusinessTeamNotifications;
  readonly customerNotifications: BusinessCustomerNotifications;
  readonly notificationCustomization: BusinessNotificationCustomization;

  readonly businessHours: BusinessHours;
  readonly businessLinks: BusinessLinks;
  readonly contactDetails: BusinessContactDetails;
  /** Web analytics loaded on the public booking page */
  readonly analytics: BusinessAnalytics;
  /** Review emails and auto-publishing */
  readonly reviewSettings: BusinessReviewSettings;

  // subscription
  readonly subscriptionPlan: SubscriptionPlan;
  readonly subscriptionStatus: SubscriptionStatus;
  readonly trialEndsAt: Date | null;
  // audit
  readonly createdAt: Date;
  readonly createdBy: string;
  readonly updatedAt: Date;
  readonly updatedBy: string;
  readonly deletedAt: Date | null;
  readonly deletedBy: string | null;
  readonly isDeleted: boolean;
}

// ── Create input ──────────────────────────────────────────────────────────────

export interface CreateBusinessInput {
  id: string;
  ownerId: string;
  slug: string;
  name: string;
  industry: BusinessIndustry;
  defaultTimeZone: string;
  /** Starting language of both the app and the booking page; English when omitted */
  language?: string;
  createdBy: string;
}

// ── Entity ────────────────────────────────────────────────────────────────────

export class Business {
  private readonly props: BusinessProps;

  private constructor(props: BusinessProps) {
    this.props = props;
  }

  /**
   * Creates a brand-new Business with defaults applied.
   * Use this in application use-cases, never for rehydrating persisted data.
   */
  static create(input: CreateBusinessInput): Business {
    const now = new Date();
    const trialEndsAt = new Date(now);
    trialEndsAt.setDate(trialEndsAt.getDate() + 14);

    return new Business({
      id: input.id,
      ownerId: input.ownerId,
      slug: input.slug,
      name: input.name,
      industry: input.industry,
      about: '',
      appearInSearchResults: false,
      onlineBookingEnabled: true,
      status: 'pending_setup',
      suspendedReason: null,
      brandDetail: {
        bannerImageUrl: '',
        brandLogoUrl: '',
      },
      brandApperanceDetails: {
        brandColor: '#111111',
        brandButtonShape: 'rounded',
        theme: 'system',
        gallaryPhotosUrls: [],
      },
      locationDetails: {
        address: '',
        city: '',
        state: '',
        zip: '',
        country: '',
        currency: 'USD',
        timeZone: input.defaultTimeZone ?? 'UTC',
        language: input.language ?? 'en',
      },
      bookingPolicies: {
        leadTime: { unit: 'days', value: 0 },
        scheduleWindow: { unit: 'days', value: 10 },
        cancellationPolicy: null,
        bookingPolicyText: '',
        showPolicyOnBookingPage: false,
      },
      bookingSetup: {
        bookAppointmentSectionVisible: true,
        bookClassSectionVisible: true,
        aboutUsSectionVisible: true,
        ourTeamSectionVisible: true,
        servicesSectionVisible: true,
        classesSectionVisible: true,
        showFirstAvailable: false,
        skipTeamSelection: false,
        allowToBookMultipleServices: false,
        bypassTeamMemberSelection: false,
        customerLoginEnabled: false,
        customerLoginRequired: false,
        hidePikslotsBranding: false,
        accordionView: true,
        allowRescheduling: false,
        allowCancellations: false,
        showBookNewButton: false,
      },
      bookingContactFields: {
        name: { enabled: true, required: true },
        email: { enabled: true, required: false },
        phone: { enabled: true, required: true },
        address: { enabled: false, required: false },
        customFields: [],
      },
      bookingCustomization: {
        language: input.language ?? 'en',
        timeFormat: '12 hours',
        weekStartsOn: 'monday',
        showBookAnotherAppointmentButton: true,
        showServiceAndClassPrices: true,
        showServiceAndClassDuration: true,
        showBusinessHours: true,
        showLocalTime: true,
      },
      bookingLabelOverrides: {
        service: 'Service',
        class: 'Class',
        teamMember: 'Team member',
        city: 'City',
        state: 'State',
        postalCode: 'Postal code',
        termsAndConditions: {
          label: '',
          link: '',
          requireTermsAcceptance: false,
        },
        redirection: {
          label: '',
          link: '',
        },
      },
      businessHours: {
        monday: { enabled: true, openTime: '09:00', closeTime: '17:00' },
        tuesday: { enabled: true, openTime: '09:00', closeTime: '17:00' },
        wednesday: { enabled: true, openTime: '09:00', closeTime: '17:00' },
        thursday: { enabled: true, openTime: '09:00', closeTime: '17:00' },
        friday: { enabled: true, openTime: '09:00', closeTime: '17:00' },
        saturday: { enabled: false, openTime: '09:00', closeTime: '17:00' },
        sunday: { enabled: false, openTime: '09:00', closeTime: '17:00' },
      },
      businessLinks: {
        Website: '',
        Facebook: '',
        Tiktok: '',
        X: '',
        Youtube: '',
        Instagram: '',
        LinkedIn: '',
      },
      contactDetails: {
        primaryEmail: '',
        primaryPhone: { countryCode: '+1', number: '' },
        additionalEmails: [],
        additionalPhones: [],
      },
      analytics: {
        umami: { ...DEFAULT_BUSINESS_ANALYTICS.umami },
      },
      reviewSettings: { ...DEFAULT_BUSINESS_REVIEW_SETTINGS },
      teamNotifications: {
        notifyBookingConfirmation: true,
        notifyBookingChanges: true,
        notifyBookingCancellations: true,
        bookingRemindersTime: { active: true, type: 'email', unit: 'hours', value: 24 },
        extraCCEmails: [],
      },
      customerNotifications: {
        notifyBookingConfirmation: true,
        notifyBookingChanges: true,
        notifyBookingCancellations: true,
        bookingRemindersTime: { active: true, type: 'email', unit: 'hours', value: 24 },
      },
      notificationCustomization: {
        emailSenderName: '',
        emailSignature: '',
      },
      subscriptionPlan: 'free',
      subscriptionStatus: 'trialing',
      trialEndsAt,
      createdAt: now,
      createdBy: input.createdBy,
      updatedAt: now,
      updatedBy: input.createdBy,
      deletedAt: null,
      deletedBy: null,
      isDeleted: false,
    });
  }

  /**
   * Reconstitutes a Business from already-validated data (e.g. a database row).
   * Never call with raw untrusted input.
   */
  static reconstitute(props: BusinessProps): Business {
    return new Business(props);
  }

  // ── Permissions ────────────────────────────────────────────────────────────

  /**
   * Who may change a business's settings: the Platform Owner for any business,
   * a Business Owner or Admin only for the business they belong to.
   */
  static canUpdateSettings(callerRole: UserRole, isPartOfSameBusiness: boolean): boolean {
    if (callerRole === 'Platform Owner') return true;
    return (callerRole === 'Business Owner' || callerRole === 'Admin') && isPartOfSameBusiness;
  }

  /**
   * Who may read a business's settings: the Platform Owner for any business,
   * anyone else with access to the app only for the business they belong to.
   */
  static canView(callerRole: UserRole, isPartOfSameBusiness: boolean): boolean {
    if (callerRole === 'Platform Owner') return true;
    return callerRole !== 'No Access' && isPartOfSameBusiness;
  }

  // ── Identity ───────────────────────────────────────────────────────────────

  get id(): string {
    return this.props.id;
  }

  equals(other: Business): boolean {
    return this.props.id === other.props.id;
  }

  // ── Core fields ────────────────────────────────────────────────────────────

  get ownerId(): string {
    return this.props.ownerId;
  }
  get slug(): string {
    return this.props.slug;
  }
  get name(): string {
    return this.props.name;
  }
  get industry(): BusinessIndustry {
    return this.props.industry;
  }
  get about(): string {
    return this.props.about;
  }
  get appearInSearchResults(): boolean {
    return this.props.appearInSearchResults;
  }
  get onlineBookingEnabled(): boolean {
    return this.props.onlineBookingEnabled;
  }
  get status(): BusinessStatus {
    return this.props.status;
  }
  get suspendedReason(): string | null {
    return this.props.suspendedReason;
  }

  // ── Settings ───────────────────────────────────────────────────────────────

  get brandDetail(): BrandDetails {
    return this.props.brandDetail;
  }
  get brandApperanceDetails(): BrandApperanceDetails {
    return this.props.brandApperanceDetails;
  }
  get locationDetails(): LocationDetails {
    return this.props.locationDetails;
  }
  get bookingPolicies(): BookingPolicies {
    return this.props.bookingPolicies;
  }
  get bookingSetup(): BookingSetup {
    return this.props.bookingSetup;
  }
  get bookingContactFields(): BookingContactFields {
    return this.props.bookingContactFields;
  }
  get bookingCustomization(): BookingCustomization {
    return this.props.bookingCustomization;
  }
  get bookingLabelOverrides(): BookingLabelOverrides {
    return this.props.bookingLabelOverrides;
  }

  get businessHours(): BusinessHours {
    return this.props.businessHours;
  }

  get businessLinks(): BusinessLinks {
    return this.props.businessLinks;
  }

  get contactDetails(): BusinessContactDetails {
    return this.props.contactDetails;
  }

  get analytics(): BusinessAnalytics {
    return this.props.analytics;
  }

  get reviewSettings(): BusinessReviewSettings {
    return this.props.reviewSettings;
  }

  // ── Notifications ──────────────────────────────────────────────────────────

  get teamNotifications(): BusinessTeamNotifications {
    return this.props.teamNotifications;
  }
  get customerNotifications(): BusinessCustomerNotifications {
    return this.props.customerNotifications;
  }
  get notificationCustomization(): BusinessNotificationCustomization {
    return this.props.notificationCustomization;
  }

  /** Business-wide master switch — when off, no team member is notified on any channel. */
  shouldNotifyTeam(event: BookingTeamEvent): boolean {
    const { teamNotifications } = this.props;
    if (event === 'booking_created') return teamNotifications.notifyBookingConfirmation;
    if (event === 'booking_updated') return teamNotifications.notifyBookingChanges;
    return teamNotifications.notifyBookingCancellations;
  }

  /** Whether the customer is emailed about this event, per Settings → Notifications → Customer notifications. */
  shouldNotifyCustomer(event: BookingCustomerEvent): boolean {
    const { customerNotifications } = this.props;
    if (event === 'booking_created') return customerNotifications.notifyBookingConfirmation;
    if (event === 'booking_updated') return customerNotifications.notifyBookingChanges;
    return customerNotifications.notifyBookingCancellations;
  }

  // ── Subscription ───────────────────────────────────────────────────────────

  get subscriptionPlan(): SubscriptionPlan {
    return this.props.subscriptionPlan;
  }
  get subscriptionStatus(): SubscriptionStatus {
    return this.props.subscriptionStatus;
  }
  get trialEndsAt(): Date | null {
    return this.props.trialEndsAt;
  }
  get isTrialing(): boolean {
    return (
      this.props.subscriptionStatus === 'trialing' &&
      this.props.trialEndsAt !== null &&
      this.props.trialEndsAt > new Date()
    );
  }

  // ── Audit fields ───────────────────────────────────────────────────────────

  get createdAt(): Date {
    return this.props.createdAt;
  }
  get createdBy(): string {
    return this.props.createdBy;
  }
  get updatedAt(): Date {
    return this.props.updatedAt;
  }
  get updatedBy(): string {
    return this.props.updatedBy;
  }
  get deletedAt(): Date | null {
    return this.props.deletedAt;
  }
  get deletedBy(): string | null {
    return this.props.deletedBy;
  }
  get isDeleted(): boolean {
    return this.props.isDeleted;
  }

  updateBrandDetails(value: {
    bannerImageUrl: string;
    logoUrl: string;
    name: string;
    slug: string;
    industry: BusinessIndustry;
    about: string;
    updatedBy: string;
  }): Business {
    return new Business({
      ...this.props,
      name: value.name,
      slug: value.slug,
      industry: value.industry,
      about: value.about,
      brandDetail: {
        bannerImageUrl: value.bannerImageUrl,
        brandLogoUrl: value.logoUrl,
      },
      updatedAt: new Date(),
      updatedBy: value.updatedBy,
    });
  }

  updateBrandDetailImageUrls(input: { brandLogoUrl: string; brandImageUrl: string }): Business {
    return new Business({
      ...this.props,
      brandDetail: {
        brandLogoUrl: input.brandLogoUrl,
        bannerImageUrl: input.brandImageUrl,
      },
    });
  }

  updateGalleryPhotos(gallaryPhotosUrls: string[]): Business {
    return new Business({
      ...this.props,
      brandApperanceDetails: {
        ...this.props.brandApperanceDetails,
        gallaryPhotosUrls,
      },
    });
  }

  updateGeneral(value: { language: string; updatedBy: string }): Business {
    return new Business({
      ...this.props,
      locationDetails: {
        ...this.props.locationDetails,
        language: value.language,
      },
      updatedAt: new Date(),
      updatedBy: value.updatedBy,
    });
  }

  updateLocation(value: {
    address: string;
    city: string;
    state: string;
    zip: string;
    country: string;
    currency: SupportedCurrencies;
    timeZone: string;
    updatedBy: string;
  }): Business {
    return new Business({
      ...this.props,
      locationDetails: {
        ...this.props.locationDetails,
        address: value.address,
        city: value.city,
        state: value.state,
        zip: value.zip,
        country: value.country,
        currency: value.currency,
        timeZone: value.timeZone,
      },
      updatedAt: new Date(),
      updatedBy: value.updatedBy,
    });
  }

  updateAppearance(value: {
    brandColor: string;
    brandButtonShape: BrandButtonShape;
    theme: BrandTheme;
    gallaryPhotosUrls: string[];
    updatedBy: string;
  }): Business {
    return new Business({
      ...this.props,
      brandApperanceDetails: {
        brandColor: value.brandColor,
        brandButtonShape: value.brandButtonShape,
        theme: value.theme,
        gallaryPhotosUrls: value.gallaryPhotosUrls,
      },
      updatedAt: new Date(),
      updatedBy: value.updatedBy,
    });
  }

  updateVisibility(value: {
    appearInSearchResults: boolean;
    onlineBookingEnabled: boolean;
    updatedBy: string;
  }): Business {
    return new Business({
      ...this.props,
      appearInSearchResults: value.appearInSearchResults,
      onlineBookingEnabled: value.onlineBookingEnabled,
      updatedAt: new Date(),
      updatedBy: value.updatedBy,
    });
  }

  updateBookingCustomization(value: {
    language: string;
    timeFormat: '12 hours' | '24 hours';
    weekStartsOn: WeekDay;
    showBookAnotherAppointmentButton: boolean;
    showServiceAndClassPrices: boolean;
    showServiceAndClassDuration: boolean;
    showBusinessHours: boolean;
    showLocalTime: boolean;
    labelService: string;
    labelClass: string;
    labelTeamMember: string;
    labelCity: string;
    labelState: string;
    labelPostalCode: string;
    termsLabel: string;
    termsLink: string;
    requireTermsAcceptance: boolean;
    redirectLabel: string;
    redirectLink: string;
    updatedBy: string;
  }): Business {
    return new Business({
      ...this.props,
      bookingCustomization: {
        language: value.language,
        timeFormat: value.timeFormat,
        weekStartsOn: value.weekStartsOn,
        showBookAnotherAppointmentButton: value.showBookAnotherAppointmentButton,
        showServiceAndClassPrices: value.showServiceAndClassPrices,
        showServiceAndClassDuration: value.showServiceAndClassDuration,
        showBusinessHours: value.showBusinessHours,
        showLocalTime: value.showLocalTime,
      },
      bookingLabelOverrides: {
        service: value.labelService,
        class: value.labelClass,
        teamMember: value.labelTeamMember,
        city: value.labelCity,
        state: value.labelState,
        postalCode: value.labelPostalCode,
        termsAndConditions: {
          label: value.termsLabel,
          link: value.termsLink,
          requireTermsAcceptance: value.requireTermsAcceptance,
        },
        redirection: {
          label: value.redirectLabel,
          link: value.redirectLink,
        },
      },
      updatedAt: new Date(),
      updatedBy: value.updatedBy,
    });
  }

  updateBookingSetup(value: {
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
    nameEnabled: boolean;
    nameRequired: boolean;
    emailEnabled: boolean;
    emailRequired: boolean;
    phoneEnabled: boolean;
    phoneRequired: boolean;
    addressEnabled: boolean;
    addressRequired: boolean;
    customFields: CustomContactField[];
    updatedBy: string;
  }): Business {
    return new Business({
      ...this.props,
      bookingSetup: {
        bookAppointmentSectionVisible: value.bookAppointmentSectionVisible,
        bookClassSectionVisible: value.bookClassSectionVisible,
        aboutUsSectionVisible: value.aboutUsSectionVisible,
        ourTeamSectionVisible: value.ourTeamSectionVisible,
        servicesSectionVisible: value.servicesSectionVisible,
        classesSectionVisible: value.classesSectionVisible,
        showFirstAvailable: value.showFirstAvailable,
        skipTeamSelection: value.skipTeamSelection,
        allowToBookMultipleServices: value.allowToBookMultipleServices,
        bypassTeamMemberSelection: value.bypassTeamMemberSelection,
        customerLoginEnabled: value.customerLoginEnabled,
        customerLoginRequired: value.customerLoginRequired,
        hidePikslotsBranding: value.hidePikslotsBranding,
        accordionView: value.accordionView,
        allowRescheduling: value.allowRescheduling,
        allowCancellations: value.allowCancellations,
        showBookNewButton: value.showBookNewButton,
      },
      bookingContactFields: {
        name: { enabled: value.nameEnabled, required: value.nameRequired },
        email: { enabled: value.emailEnabled, required: value.emailRequired },
        phone: { enabled: value.phoneEnabled, required: value.phoneRequired },
        address: { enabled: value.addressEnabled, required: value.addressRequired },
        customFields: [...value.customFields],
      },
      updatedAt: new Date(),
      updatedBy: value.updatedBy,
    });
  }

  updateBookingPolicies(value: {
    leadTime: { unit: TimeUnit; value: number };
    scheduleWindow: { unit: TimeUnit; value: number };
    cancellationPolicy: { unit: TimeUnit; value: number } | null;
    bookingPolicyText: string;
    showPolicyOnBookingPage: boolean;
    updatedBy: string;
  }): Business {
    return new Business({
      ...this.props,
      bookingPolicies: {
        leadTime: value.leadTime,
        scheduleWindow: value.scheduleWindow,
        cancellationPolicy: value.cancellationPolicy,
        bookingPolicyText: value.bookingPolicyText,
        showPolicyOnBookingPage: value.showPolicyOnBookingPage,
      },
      updatedAt: new Date(),
      updatedBy: value.updatedBy,
    });
  }

  updateBusinessHours({
    businessHours,
    updatedBy,
  }: {
    businessHours: BusinessHours;
    updatedBy: string;
  }): Business {
    return new Business({ ...this.props, businessHours, updatedAt: new Date(), updatedBy });
  }

  updateBusinessLinks({
    businessLinks,
    updatedBy,
  }: {
    businessLinks: BusinessLinks;
    updatedBy: string;
  }): Business {
    return new Business({ ...this.props, businessLinks, updatedAt: new Date(), updatedBy });
  }

  updateContactDetails({
    contactDetails,
    updatedBy,
  }: {
    contactDetails: BusinessContactDetails;
    updatedBy: string;
  }): Business {
    return new Business({ ...this.props, contactDetails, updatedAt: new Date(), updatedBy });
  }

  updateAnalytics({
    analytics,
    updatedBy,
  }: {
    analytics: BusinessAnalytics;
    updatedBy: string;
  }): Business {
    return new Business({ ...this.props, analytics, updatedAt: new Date(), updatedBy });
  }

  updateReviewSettings({
    reviewSettings,
    updatedBy,
  }: {
    reviewSettings: BusinessReviewSettings;
    updatedBy: string;
  }): Business {
    return new Business({ ...this.props, reviewSettings, updatedAt: new Date(), updatedBy });
  }

  updateTeamNotifications(value: BusinessTeamNotifications & { updatedBy: string }): Business {
    const { updatedBy, ...teamNotifications } = value;
    return new Business({
      ...this.props,
      teamNotifications,
      updatedAt: new Date(),
      updatedBy,
    });
  }

  updateCustomerNotifications(
    value: BusinessCustomerNotifications & { updatedBy: string },
  ): Business {
    const { updatedBy, ...customerNotifications } = value;
    return new Business({ ...this.props, customerNotifications, updatedAt: new Date(), updatedBy });
  }

  updateNotificationCustomization(
    value: BusinessNotificationCustomization & { updatedBy: string },
  ): Business {
    const { updatedBy, ...notificationCustomization } = value;
    return new Business({
      ...this.props,
      notificationCustomization,
      updatedAt: new Date(),
      updatedBy,
    });
  }
}
