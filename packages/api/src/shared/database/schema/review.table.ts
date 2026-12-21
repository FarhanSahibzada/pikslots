import { Insertable, Selectable, Updateable } from 'kysely';
import type { ReviewStatus } from '@pikslots/domain';
import type { AuditFields } from './audit.table';

export interface ReviewTable extends AuditFields {
  id: string; // uuid primary key
  business_id: string; // fk → businesses.id
  booking_id: string; // fk → bookings.id, unique: one review per booking
  customer_id: string; // fk → customers.id
  customer_name: string; // copied from the customer when the review is written
  service_title: string; // copied from the booking
  booking_start_time: Date; // copied from the booking, UTC timestamptz
  rating: number; // 1–5
  comment: string; // may be empty
  status: ReviewStatus; // pending | published | hidden
  published_at: Date | null;
  reply: string | null; // the business's public answer
  replied_at: Date | null;
  replied_by: string | null; // users.id
}

export type ReviewTableSelect = Selectable<ReviewTable>;
export type ReviewTableInsert = Insertable<ReviewTable>;
export type ReviewTableUpdate = Updateable<ReviewTable>;
