import { err, ok } from '../../shared';
import type { Result, ValidationError } from '../../shared';

export type ReviewSendAfterUnit = 'minutes' | 'hours' | 'days';

export const REVIEW_SEND_AFTER_UNITS: readonly ReviewSendAfterUnit[] = ['minutes', 'hours', 'days'];

/** How long after a booking ends its review email goes out. */
export interface ReviewSendAfter {
  value: number;
  unit: ReviewSendAfterUnit;
}

/** The longest wait before a review email: 30 days. */
export const REVIEW_SEND_AFTER_MAX_MINUTES = 30 * 24 * 60;

const MINUTES_PER_UNIT: Record<ReviewSendAfterUnit, number> = {
  minutes: 1,
  hours: 60,
  days: 24 * 60,
};

export function reviewSendAfterMinutes(sendAfter: ReviewSendAfter): number {
  return sendAfter.value * MINUTES_PER_UNIT[sendAfter.unit];
}

/** A whole number of minutes, hours or days, from 0 (as soon as the booking ends) up to 30 days. */
export function validateReviewSendAfter(
  sendAfter: ReviewSendAfter,
): Result<ReviewSendAfter, ValidationError> {
  const invalid = (message: string): Result<ReviewSendAfter, ValidationError> =>
    err({ kind: 'validation', message, timestamp: new Date() });

  if (!REVIEW_SEND_AFTER_UNITS.includes(sendAfter.unit))
    return invalid(`sendAfter.unit must be one of ${REVIEW_SEND_AFTER_UNITS.join(', ')}`);
  if (!Number.isInteger(sendAfter.value) || sendAfter.value < 0)
    return invalid('sendAfter.value must be a whole number, 0 or more');
  if (reviewSendAfterMinutes(sendAfter) > REVIEW_SEND_AFTER_MAX_MINUTES)
    return invalid('Review emails can be sent at most 30 days after the booking');
  return ok({ value: sendAfter.value, unit: sendAfter.unit });
}

/**
 * How the business collects customer reviews.
 *
 * - `sendReviewEmails`: email a review link to the customer once a booking labelled
 *   Completed has ended.
 * - `sendAfter`: how long after the booking ends that email goes out.
 * - `autoPublish`: show new reviews on the booking page straight away. Otherwise they
 *   wait in Settings → Reviews until the business publishes them.
 *
 * Emails and auto-publish are off by default, so no customer is emailed until the
 * business turns it on.
 */
export interface BusinessReviewSettings {
  sendReviewEmails: boolean;
  sendAfter: ReviewSendAfter;
  autoPublish: boolean;
}

export const DEFAULT_BUSINESS_REVIEW_SETTINGS: BusinessReviewSettings = {
  sendReviewEmails: false,
  sendAfter: { value: 1, unit: 'hours' },
  autoPublish: false,
};
