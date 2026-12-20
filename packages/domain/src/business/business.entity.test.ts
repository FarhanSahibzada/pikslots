import { describe, it, expect } from 'vitest';
import { Business } from './business.entity';
import type { UserRole } from '../user/types';

const ROLES: UserRole[] = [
  'Platform Owner',
  'Business Owner',
  'Admin',
  'Enhanced',
  'Standard',
  'No Access',
];

describe('Business.canUpdateSettings', () => {
  const allowedInOwnBusiness: UserRole[] = ['Platform Owner', 'Business Owner', 'Admin'];

  it.each(ROLES)('%s, in their own business', (role) => {
    expect(Business.canUpdateSettings(role, true)).toBe(allowedInOwnBusiness.includes(role));
  });

  it.each(ROLES)('%s, in another business', (role) => {
    expect(Business.canUpdateSettings(role, false)).toBe(role === 'Platform Owner');
  });
});

describe('Business.canView', () => {
  it.each(ROLES)('%s, in their own business', (role) => {
    expect(Business.canView(role, true)).toBe(role !== 'No Access');
  });

  it.each(ROLES)('%s, in another business', (role) => {
    expect(Business.canView(role, false)).toBe(role === 'Platform Owner');
  });
});
