export const CLASS_SESSION_ENDPOINTS = {
  REGISTER: '/class-sessions/register',
  FIND_ALL_BY_BUSINESS: '/class-sessions/business/:businessId',
  FIND_ALL_BY_BUSINESS_FOR_CUSTOMER: '/class-sessions/business/:businessId/customer/:customerId',
  FIND_BY_ID: '/class-sessions/:classSessionId',
  EDIT: '/class-sessions/:classSessionId',
  DELETE: '/class-sessions/:classSessionId',
} as const;
