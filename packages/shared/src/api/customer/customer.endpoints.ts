export const CUSTOMER_ENDPOINTS = {
  REGISTER: '/customers/register',
  FIND_ALL_BY_BUSINESS: '/customers/by-business/:businessId',
  EXPORT_BY_BUSINESS: '/customers/export/:businessId',
  CREATE_IMPORT: '/customers/imports/:businessId',
  START_IMPORT: '/customers/imports/:importId/start',
  FIND_IMPORT: '/customers/imports/:importId',
  DEBOUNCE_CUSTOMER_SEARCH_BY_BUSINESS: '/customers/:businessId/search',
  FIND_BY_ID: '/customers/:customerId',
  FIND_LATEST_BOOKING_ANSWERS: '/customers/:customerId/latest-booking-answers',
  EDIT: '/customers/:customerId',
  DELETE: '/customers/:customerId',
  UPDATE_PROFILE_IMAGE: '/customer/:customerId/profile-image',
} as const;
