import { Customer, err, ok } from '@pikslots/domain';
import type {
  CustomerAlreadyExistsError,
  CustomerNotFoundError,
  CustomerRepository,
  InfrastructureError,
  PublicBookingContactInput,
  Result,
} from '@pikslots/domain';
import { v7 as uuidv7 } from 'uuid';

const EMPTY_SOCIAL_LINKS = {
  Website: '',
  Instagram: '',
  Facebook: '',
  Tiktok: '',
  X: '',
  Youtube: '',
  LinkedIn: '',
} as const;

/**
 * The customer behind a public booking: an existing customer of the business
 * with the same email (or name, when no email was given), or a new one made
 * from the contact details. Shared by service and class bookings.
 */
export async function findOrCreatePublicCustomer(
  customerRepository: CustomerRepository,
  businessId: string,
  contact: PublicBookingContactInput,
): Promise<
  Result<
    Customer,
    CustomerAlreadyExistsError | CustomerNotFoundError | InfrastructureError
  >
> {
  const email = contact.email?.trim();
  const fullName = {
    firstName: contact.firstName,
    lastName: contact.lastName,
  };

  const existing = await customerRepository.findByEmailOrName(
    email ?? null,
    fullName,
    businessId,
  );

  if (!existing.ok) return err(existing.error);
  if (existing.value != null && existing.value.name.firstName.length > 0)
    return ok(existing.value);

  const id = uuidv7();
  const customer = Customer.create({
    id,
    name: {
      firstName: contact.firstName.trim(),
      lastName: contact.lastName.trim(),
    },
    email: email ?? null,
    additionalEmail: null,
    primaryPhone: contact.phone?.trim() || null,
    additionalPhone: null,
    company: null,
    country: null,
    address: contact.address?.trim() || null,
    city: null,
    state: null,
    zipCode: null,
    notes: null,
    customerSocialLinks: { ...EMPTY_SOCIAL_LINKS },
    // Custom field answers are saved on the booking, not the customer.
    additionalFields: null,
    profileImageUrl: null,
    businessId,
    createdBy: id,
  });

  const saved = await customerRepository.save(customer);
  if (!saved.ok) return err(saved.error);
  return ok(customer);
}
