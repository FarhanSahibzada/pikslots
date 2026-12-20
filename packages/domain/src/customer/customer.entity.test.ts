import { describe, expect, it } from 'vitest';
import type { UserRole } from '../user';
import { Customer } from './customer.entity';

describe('Customer.canImportExportCustomers', () => {
  it('allows a Platform Owner for any business', () => {
    expect(Customer.canImportExportCustomers('Platform Owner', false)).toBe(true);
    expect(Customer.canImportExportCustomers('Platform Owner', true)).toBe(true);
  });

  it('allows a Business Owner for their own business only', () => {
    expect(Customer.canImportExportCustomers('Business Owner', true)).toBe(true);
    expect(Customer.canImportExportCustomers('Business Owner', false)).toBe(false);
  });

  it.each<UserRole>(['Admin', 'Enhanced', 'Standard', 'No Access'])(
    'denies %s, even in their own business',
    (role) => {
      expect(Customer.canImportExportCustomers(role, true)).toBe(false);
    },
  );
});
