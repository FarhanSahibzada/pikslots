import { resetTestInfra } from './reset-test-infra';

/** Jest globalTeardown: leave nothing behind in Postgres, Redis or S3. */
export default async function globalTeardown(): Promise<void> {
  await resetTestInfra();
}
