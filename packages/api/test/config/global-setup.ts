import { rmSync } from 'node:fs';
import { HTTP_FAILURE_TRACE_PATH } from '../common/http-failure-trace';
import { resetTestInfra } from './reset-test-infra';

/** Jest globalSetup: start the whole e2e run from empty Postgres, Redis and S3. */
export default async function globalSetup(): Promise<void> {
  rmSync(HTTP_FAILURE_TRACE_PATH, { force: true });
  await resetTestInfra();
}
