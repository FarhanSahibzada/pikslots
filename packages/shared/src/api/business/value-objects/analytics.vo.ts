/** Umami website of the business's public booking page. An empty `websiteId` means analytics are off. */
export interface BusinessUmamiAnalytics {
  websiteId: string;
  /** Empty means Umami Cloud. Must be https on a host the platform allows. */
  scriptUrl: string;
}

export interface BusinessAnalytics {
  umami: BusinessUmamiAnalytics;
}
