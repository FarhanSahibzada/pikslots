import type { ReviewSendAfter } from '@pikslots/domain';
import { ReviewRequestRepositoryTestImpl } from '../repository/review.request.repository.fake.impl';
import { ReviewRequestScheduler } from './review.request.scheduler';

// @nestjs/schedule ships as ESM, which jest doesn't load; the cron decorator isn't under test
jest.mock('@nestjs/schedule', () => ({
  Cron: () => () => undefined,
  CronExpression: { EVERY_5_MINUTES: '0 */5 * * * *' },
}));

const NOW = new Date('2026-06-16T12:00:00.000Z');
const minutesAgo = (minutes: number) =>
  new Date(NOW.getTime() - minutes * 60_000);

describe('ReviewRequestScheduler', () => {
  let requests: ReviewRequestRepositoryTestImpl;
  type QueuedJob = { name: string; data: { bookingId: string }; opts: unknown };
  let queue: { addBulk: jest.Mock<Promise<void>, [QueuedJob[]]> };
  let scheduler: ReviewRequestScheduler;

  const add = (
    bookingId: string,
    endedAt: Date,
    sendReviewEmails = true,
    sendAfter?: ReviewSendAfter,
  ) =>
    requests.bookings.push({
      bookingId,
      businessId: 'business-1',
      endedAt,
      customerEmail: 'alice@example.com',
      sendReviewEmails,
      sendAfter,
    });

  const queuedIds = () =>
    queue.addBulk.mock.calls.flatMap(([jobs]) =>
      jobs.map((job) => job.data.bookingId),
    );

  beforeEach(() => {
    requests = new ReviewRequestRepositoryTestImpl();
    queue = {
      addBulk: jest
        .fn<Promise<void>, [QueuedJob[]]>()
        .mockResolvedValue(undefined),
    };
    scheduler = new ReviewRequestScheduler(requests, queue as never);
  });

  it('queues bookings that ended at least an hour ago', async () => {
    add('booking-a', minutesAgo(61));
    add('booking-b', minutesAgo(30));

    await scheduler.queueDueReviewRequests(NOW);

    expect(queuedIds()).toEqual(['booking-a']);
    expect(queue.addBulk.mock.calls[0][0][0]).toEqual({
      name: 'review.request.send',
      data: { bookingId: 'booking-a', source: 'schedule' },
      opts: { jobId: 'review-request-booking-a' },
    });
  });

  it('waits as long as the business chose after the booking', async () => {
    add('booking-ready', minutesAgo(3 * 60 + 1), true, {
      value: 3,
      unit: 'hours',
    });
    add('booking-early', minutesAgo(2 * 60), true, { value: 3, unit: 'hours' });
    add('booking-now', minutesAgo(1), true, { value: 0, unit: 'minutes' });
    add('booking-days', minutesAgo(2 * 24 * 60 - 5), true, {
      value: 2,
      unit: 'days',
    });

    await scheduler.queueDueReviewRequests(NOW);

    expect(queuedIds().sort()).toEqual(['booking-now', 'booking-ready']);
  });

  it('still emails a booking up to a week after its send time', async () => {
    add('booking-late', minutesAgo((10 + 6) * 24 * 60), true, {
      value: 10,
      unit: 'days',
    });
    add('booking-too-late', minutesAgo((10 + 8) * 24 * 60), true, {
      value: 10,
      unit: 'days',
    });

    await scheduler.queueDueReviewRequests(NOW);

    expect(queuedIds()).toEqual(['booking-late']);
  });

  it('skips bookings that ended over a week ago, and businesses with review emails off', async () => {
    add('booking-old', minutesAgo(8 * 24 * 60));
    add('booking-off', minutesAgo(90), false);

    const queued = await scheduler.queueDueReviewRequests(NOW);

    expect(queued).toBe(0);
    expect(queue.addBulk).not.toHaveBeenCalled();
  });

  it('skips bookings already asked or reviewed', async () => {
    add('booking-asked', minutesAgo(90));
    add('booking-reviewed', minutesAgo(90));
    requests.requested.add('booking-asked');
    requests.bookings[1].reviewed = true;

    expect(await scheduler.queueDueReviewRequests(NOW)).toBe(0);
  });

  it('reads in batches of 500', async () => {
    for (let i = 0; i < 1201; i++)
      add(`booking-${String(i).padStart(4, '0')}`, minutesAgo(90));

    const queued = await scheduler.queueDueReviewRequests(NOW);

    expect(queued).toBe(1201);
    expect(queue.addBulk).toHaveBeenCalledTimes(3);
    expect(new Set(queuedIds()).size).toBe(1201);
  });
});
