export const REVIEW_ENDPOINTS = {
  // business (signed in)
  FIND_BY_BUSINESS: '/businesses/:id/reviews',
  REQUEST: '/businesses/:id/reviews/request',
  UPDATE_STATUS: '/reviews/:reviewId/status',
  REPLY: '/reviews/:reviewId/reply',
  // public booking page
  FIND_PUBLISHED: '/public-booking-page/:businessSlug/reviews',
  REQUEST_LINK: '/public-booking-page/:businessSlug/reviews/request-link',
  // the link in a review email
  FIND_LINK: '/public-reviews/:token',
  SUBMIT: '/public-reviews/:token',
} as const;
