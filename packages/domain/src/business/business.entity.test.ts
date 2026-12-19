import { describe, it, expect } from 'vitest';
import { Business } from './business.entity';

function buildBusiness(language?: string) {
  return Business.create({
    id: 'biz_1',
    ownerId: 'owner_1',
    slug: 'joes-barbershop',
    name: "Joe's Barbershop",
    industry: 'salon_and_beauty',
    defaultTimeZone: 'UTC',
    language,
    createdBy: 'owner_1',
  });
}

describe('Business.create language', () => {
  it('starts the app and the booking page in English when no language is given', () => {
    const business = buildBusiness();
    expect(business.locationDetails.language).toBe('en');
    expect(business.bookingCustomization.language).toBe('en');
  });

  it('starts both the app and the booking page in the chosen language', () => {
    const business = buildBusiness('ru');
    expect(business.locationDetails.language).toBe('ru');
    expect(business.bookingCustomization.language).toBe('ru');
  });
});

describe('Business.shouldNotifyTeam', () => {
  it('is on for every booking event by default', () => {
    const business = buildBusiness();
    expect(business.shouldNotifyTeam('booking_created')).toBe(true);
    expect(business.shouldNotifyTeam('booking_updated')).toBe(true);
    expect(business.shouldNotifyTeam('booking_cancelled')).toBe(true);
  });

  it('maps each event to its own team notification toggle', () => {
    const business = buildBusiness().updateTeamNotifications({
      ...buildBusiness().teamNotifications,
      notifyBookingConfirmation: false,
      notifyBookingChanges: true,
      notifyBookingCancellations: false,
      updatedBy: 'owner_1',
    });
    expect(business.shouldNotifyTeam('booking_created')).toBe(false);
    expect(business.shouldNotifyTeam('booking_updated')).toBe(true);
    expect(business.shouldNotifyTeam('booking_cancelled')).toBe(false);
  });
});

describe('Business.shouldNotifyCustomer', () => {
  it('is on for every booking event by default', () => {
    const business = buildBusiness();
    expect(business.shouldNotifyCustomer('booking_created')).toBe(true);
    expect(business.shouldNotifyCustomer('booking_updated')).toBe(true);
    expect(business.shouldNotifyCustomer('booking_cancelled')).toBe(true);
  });

  it('maps each event to its own customer notification switch', () => {
    const business = buildBusiness();
    const confirmationsOnly = business.updateCustomerNotifications({
      ...business.customerNotifications,
      notifyBookingConfirmation: true,
      notifyBookingChanges: false,
      notifyBookingCancellations: false,
      updatedBy: 'owner_1',
    });
    expect(confirmationsOnly.shouldNotifyCustomer('booking_created')).toBe(true);
    expect(confirmationsOnly.shouldNotifyCustomer('booking_updated')).toBe(false);
    expect(confirmationsOnly.shouldNotifyCustomer('booking_cancelled')).toBe(false);

    const changesAndCancellations = business.updateCustomerNotifications({
      ...business.customerNotifications,
      notifyBookingConfirmation: false,
      notifyBookingChanges: true,
      notifyBookingCancellations: true,
      updatedBy: 'owner_1',
    });
    expect(changesAndCancellations.shouldNotifyCustomer('booking_created')).toBe(false);
    expect(changesAndCancellations.shouldNotifyCustomer('booking_updated')).toBe(true);
    expect(changesAndCancellations.shouldNotifyCustomer('booking_cancelled')).toBe(true);
  });

  it('ignores the team switches', () => {
    const business = buildBusiness();
    const teamOff = business.updateTeamNotifications({
      ...business.teamNotifications,
      notifyBookingConfirmation: false,
      notifyBookingChanges: false,
      notifyBookingCancellations: false,
      updatedBy: 'owner_1',
    });
    expect(teamOff.shouldNotifyCustomer('booking_created')).toBe(true);
    expect(teamOff.shouldNotifyCustomer('booking_updated')).toBe(true);
    expect(teamOff.shouldNotifyCustomer('booking_cancelled')).toBe(true);
  });
});
