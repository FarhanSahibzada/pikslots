export type ReviewSendAfterUnit = 'minutes' | 'hours' | 'days';

export const REVIEW_SEND_AFTER_UNITS: readonly ReviewSendAfterUnit[] = ['minutes', 'hours', 'days'];

/** The longest wait before a review email: 30 days. Mirrors @pikslots/domain. */
export const REVIEW_SEND_AFTER_MAX_MINUTES = 30 * 24 * 60;

/** How long after a booking ends its review email goes out. */
export interface ReviewSendAfter {
  value: number;
  unit: ReviewSendAfterUnit;
}

/** Mirrors @pikslots/domain's BusinessReviewSettings. */
export interface BusinessReviewSettings {
  /** Email a review link once a booking labelled Completed has ended. */
  sendReviewEmails: boolean;
  /** How long after the booking ends that email goes out. 0 to 30 days; 1 hour by default. */
  sendAfter: ReviewSendAfter;
  /** Show new reviews on the booking page without waiting for the business to publish them. */
  autoPublish: boolean;
}
