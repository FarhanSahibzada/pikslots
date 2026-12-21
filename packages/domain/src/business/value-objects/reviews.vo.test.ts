import { describe, expect, it } from 'vitest';
import {
  REVIEW_SEND_AFTER_MAX_MINUTES,
  reviewSendAfterMinutes,
  validateReviewSendAfter,
} from './reviews.vo';

describe('validateReviewSendAfter', () => {
  it.each([
    [{ value: 0, unit: 'minutes' as const }],
    [{ value: 45, unit: 'minutes' as const }],
    [{ value: 1, unit: 'hours' as const }],
    [{ value: 30, unit: 'days' as const }],
  ])('accepts %j', (sendAfter) => {
    expect(validateReviewSendAfter(sendAfter)).toEqual({ ok: true, value: sendAfter });
  });

  it.each([
    [{ value: -1, unit: 'hours' as const }],
    [{ value: 1.5, unit: 'hours' as const }],
    [{ value: 31, unit: 'days' as const }],
    [{ value: 721, unit: 'hours' as const }],
    [{ value: 1, unit: 'weeks' as never }],
  ])('refuses %j', (sendAfter) => {
    const result = validateReviewSendAfter(sendAfter);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.kind).toBe('validation');
  });
});

describe('reviewSendAfterMinutes', () => {
  it('converts each unit to minutes', () => {
    expect(reviewSendAfterMinutes({ value: 90, unit: 'minutes' })).toBe(90);
    expect(reviewSendAfterMinutes({ value: 2, unit: 'hours' })).toBe(120);
    expect(reviewSendAfterMinutes({ value: 30, unit: 'days' })).toBe(REVIEW_SEND_AFTER_MAX_MINUTES);
  });
});
