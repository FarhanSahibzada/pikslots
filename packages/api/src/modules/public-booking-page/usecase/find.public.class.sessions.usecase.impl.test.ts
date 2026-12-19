import { PublicBookingPageRepositoryTestImpl } from '../repository/public.booking.page.repository.fake.impl';
import { PUBLIC_BOOKING_PAGE_BUSINESS_TEST_DATA } from '../repository/public.booking.page.test.data';
import { FindPublicClassSessionsUseCaseImpl } from './find.public.class.sessions.usecase.impl';

describe('FindPublicClassSessionsUseCaseImpl', () => {
  const build = (businesses = PUBLIC_BOOKING_PAGE_BUSINESS_TEST_DATA) =>
    new FindPublicClassSessionsUseCaseImpl(
      new PublicBookingPageRepositoryTestImpl(businesses),
    );

  it('returns the class and only the sessions inside the lead time and scheduling window', async () => {
    const result = await build().execute({
      businessSlug: 'glow-hair-studio',
      classId: 'class-yoga-1',
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.class.id).toBe('class-yoga-1');
    // too-soon (inside the 1 h lead time) and too-far (day 40 of 30) are left out
    expect(result.value.sessions.map((s) => s.id)).toEqual([
      'session-yoga-tomorrow',
    ]);
  });

  it('reports seats left without exposing guests', async () => {
    const result = await build().execute({
      businessSlug: 'glow-hair-studio',
      classId: 'class-yoga-1',
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const [session] = result.value.sessions;
    expect(session.seats).toBe(10);
    expect(session.seatsLeft).toBe(7);
    expect(session.provider).toEqual({
      id: 'user-stylist-1',
      firstName: 'Amina',
      lastName: 'Khan',
      avatarUrl: null,
    });
    expect(Object.keys(session)).not.toContain('guests');
    expect(Object.keys(session)).not.toContain('customerIds');
  });

  it('keeps full sessions in the list with no seats left', async () => {
    const result = await build().execute({
      businessSlug: 'glow-hair-studio',
      classId: 'class-pilates-1',
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.sessions).toHaveLength(1);
    expect(result.value.sessions[0].seatsLeft).toBe(0);
  });

  it('finds a class hidden from the booking page, so its direct link still works', async () => {
    const result = await build().execute({
      businessSlug: 'glow-hair-studio',
      classId: 'class-private-1',
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.class.isHiddenFromBookingPage).toBe(true);
    expect(result.value.sessions.map((s) => s.id)).toEqual([
      'session-private-1',
    ]);
  });

  it('returns an empty session list for a class with no upcoming sessions', async () => {
    const result = await build().execute({
      businessSlug: 'glow-hair-studio',
      classId: 'class-dance-1',
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.sessions).toEqual([]);
  });

  it('returns class_not_found for a deleted class', async () => {
    const result = await build().execute({
      businessSlug: 'glow-hair-studio',
      classId: 'class-deleted-1',
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.kind).toBe('class_not_found');
  });

  it("returns class_not_found for another business's class", async () => {
    const result = await build().execute({
      businessSlug: 'zen-spa-wellness',
      classId: 'class-yoga-1',
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.kind).toBe('class_not_found');
  });

  it('returns booking_page_not_found for an unknown slug', async () => {
    const result = await build().execute({
      businessSlug: 'nope',
      classId: 'class-yoga-1',
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.kind).toBe('booking_page_not_found');
  });

  it('returns online_booking_disabled when the business has online booking off', async () => {
    const businesses = PUBLIC_BOOKING_PAGE_BUSINESS_TEST_DATA.map((b) =>
      b.id === 'business-1' ? { ...b, onlineBookingEnabled: false } : b,
    );

    const result = await build(businesses).execute({
      businessSlug: 'glow-hair-studio',
      classId: 'class-yoga-1',
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.kind).toBe('online_booking_disabled');
  });
});
