import type { Job } from 'bullmq';

export const CUSTOMER_IMPORT_JOB = 'process' as const;

export interface CustomerImportJobData {
  importId: string;
}

export type CustomerImportJob = Job<
  CustomerImportJobData,
  void,
  typeof CUSTOMER_IMPORT_JOB
>;
