import { describe, it, expect } from 'vitest';
import { Review, REVIEW_LIMITS } from './review.entity';
import type { CreateReviewInput } from './review.entity';

function input(overrides: Partial<CreateReviewInput> = {}): CreateReviewInput {
  return {
    id: 'review_1',
    businessId: 'biz_1',
    bookingId: 'booking_1',
    customerId: 'customer_1',
    customerName: 'Amina Khan',
    serviceTitle: 'Haircut',
    bookingStartTime: '2026-06-16T15:00:00.000Z',
    rating: 5,
    comment: '  Lovely visit  ',
    autoPublish: false,
    ...overrides,
  };
}

function created(overrides: Partial<CreateReviewInput> = {}): Review {
  const result = Review.create(input(overrides));
  if (!result.ok) throw new Error(result.error.message);
  return result.value;
}

describe('Review.create', () => {
  it('waits as pending when auto-publish is off', () => {
    const review = created();
    expect(review.status).toBe('pending');
    expect(review.publishedAt).toBeNull();
  });

  it('is published straight away when auto-publish is on', () => {
    const review = created({ autoPublish: true });
    expect(review.status).toBe('published');
    expect(review.publishedAt).not.toBeNull();
  });

  it('trims the comment and records the customer as its author', () => {
    const review = created();
    expect(review.comment).toBe('Lovely visit');
    expect(review.createdBy).toBe('customer_1');
    expect(review.replyText).toBeNull();
  });

  it.each([0, 6, 3.5, Number.NaN])('rejects a rating of %s', (rating) => {
    const result = Review.create(input({ rating }));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.kind).toBe('validation');
  });

  it('rejects a comment over the limit', () => {
    const result = Review.create(
      input({ comment: 'a'.repeat(REVIEW_LIMITS.commentMaxLength + 1) }),
    );
    expect(result.ok).toBe(false);
  });
});

describe('publishing and hiding', () => {
  it('publish sets publishedAt and who changed it', () => {
    const review = created().publish('user_1');
    expect(review.status).toBe('published');
    expect(review.publishedAt).not.toBeNull();
    expect(review.updatedBy).toBe('user_1');
  });

  it('hide keeps the review but takes it off the booking page', () => {
    const review = created({ autoPublish: true }).hide('user_1');
    expect(review.status).toBe('hidden');
    expect(review.isPublished).toBe(false);
  });

  it('publishing an already published review changes nothing', () => {
    const review = created({ autoPublish: true });
    expect(review.publish('user_2')).toBe(review);
  });
});

describe('replies', () => {
  it('sets a trimmed reply with who wrote it', () => {
    const result = created().reply('  Thank you!  ', 'user_1');
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.replyText).toBe('Thank you!');
      expect(result.value.repliedBy).toBe('user_1');
      expect(result.value.repliedAt).not.toBeNull();
    }
  });

  it('an empty reply removes it', () => {
    const replied = created().reply('Thanks', 'user_1');
    if (!replied.ok) throw new Error('reply failed');
    const result = replied.value.reply('   ', 'user_1');
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.replyText).toBeNull();
      expect(result.value.repliedAt).toBeNull();
      expect(result.value.repliedBy).toBeNull();
    }
  });

  it('rejects a reply over the limit', () => {
    const result = created().reply('a'.repeat(REVIEW_LIMITS.replyMaxLength + 1), 'user_1');
    expect(result.ok).toBe(false);
  });
});

describe('Review.canManage', () => {
  it('lets the Platform Owner manage any business', () => {
    expect(Review.canManage('Platform Owner', false)).toBe(true);
  });

  it.each(['Business Owner', 'Admin'] as const)(
    'lets a %s manage their own business only',
    (role) => {
      expect(Review.canManage(role, true)).toBe(true);
      expect(Review.canManage(role, false)).toBe(false);
    },
  );

  it.each(['Standard', 'Enhanced', 'No Access'] as const)(
    'does not let a %s manage reviews',
    (role) => {
      expect(Review.canManage(role, true)).toBe(false);
    },
  );
});

describe('Review.publicName', () => {
  it.each([
    ['Amina Khan', 'Amina K.'],
    ['Amina Noor Khan', 'Amina K.'],
    ['amina khan', 'amina K.'],
    ['Amina', 'Amina'],
    ['  ', ''],
  ])('shows %s as %s', (name, expected) => {
    expect(Review.publicName(name)).toBe(expected);
  });
});
