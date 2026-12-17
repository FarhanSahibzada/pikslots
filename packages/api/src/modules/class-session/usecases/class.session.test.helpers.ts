import type { UserRole } from '@pikslots/domain';
import { CLASS_SESSION_TEST_DATA } from '../repository/class.session.test.data';

/**
 * Snapshots CLASS_SESSION_TEST_DATA once and restores it before every test,
 * so use cases that push / replace rows don't leak between tests.
 */
export function resetClassSessionTestDataBeforeEach(): void {
  let original: typeof CLASS_SESSION_TEST_DATA | undefined;
  beforeEach(() => {
    if (!original) original = [...CLASS_SESSION_TEST_DATA];
    CLASS_SESSION_TEST_DATA.length = 0;
    CLASS_SESSION_TEST_DATA.push(...original);
  });
}

export function securityContextFor(
  role: UserRole,
  userId = 'user-business-owner-1',
  businessId: string | null = 'business-1',
) {
  return { role, userId, businessId };
}
