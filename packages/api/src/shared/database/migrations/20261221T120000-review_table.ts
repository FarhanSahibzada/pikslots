import { Kysely, sql } from 'kysely';
import { PikSlotsDatabase } from '../schema';

/**
 * Customer reviews, one per booking. The customer, service and booking time are
 * copied in when the review is written, so it reads the same after the booking
 * or customer changes.
 */
export async function up(db: Kysely<PikSlotsDatabase>): Promise<void> {
  await db.schema
    .createTable('reviews')
    .addColumn('id', 'uuid', (col) => col.primaryKey().notNull())
    .addColumn('business_id', 'uuid', (col) =>
      col.notNull().references('businesses.id').onDelete('cascade'),
    )
    .addColumn('booking_id', 'uuid', (col) =>
      col.notNull().unique().references('bookings.id').onDelete('cascade'),
    )
    .addColumn('customer_id', 'uuid', (col) =>
      col.notNull().references('customers.id').onDelete('cascade'),
    )
    .addColumn('customer_name', 'varchar', (col) => col.notNull())
    .addColumn('service_title', 'varchar', (col) => col.notNull())
    .addColumn('booking_start_time', 'timestamptz', (col) => col.notNull())
    .addColumn('rating', 'smallint', (col) =>
      col.notNull().check(sql`rating BETWEEN 1 AND 5`),
    )
    .addColumn('comment', 'text', (col) => col.notNull().defaultTo(''))
    .addColumn(
      'status',
      sql`varchar CHECK (status IN ('pending', 'published', 'hidden'))`,
      (col) => col.notNull(),
    )
    .addColumn('published_at', 'timestamptz')
    .addColumn('reply', 'text')
    .addColumn('replied_at', 'timestamptz')
    .addColumn('replied_by', 'uuid')
    .addColumn('created_at', 'timestamptz', (col) =>
      col.notNull().defaultTo(sql`now()`),
    )
    .addColumn('created_by', 'varchar', (col) => col.notNull())
    .addColumn('updated_at', 'timestamptz', (col) =>
      col.notNull().defaultTo(sql`now()`),
    )
    .addColumn('updated_by', 'varchar', (col) => col.notNull())
    .addColumn('deleted_at', 'timestamptz')
    .addColumn('deleted_by', 'varchar')
    .addColumn('is_deleted', 'boolean', (col) => col.notNull().defaultTo(false))
    .execute();

  // Settings → Reviews, filtered by status, newest first
  await sql`CREATE INDEX idx_review_business_status_created
    ON reviews (business_id, status, created_at DESC, id DESC)`.execute(db);

  // Settings → Reviews with no filter, newest first
  await sql`CREATE INDEX idx_review_business_created
    ON reviews (business_id, created_at DESC, id DESC)`.execute(db);
}

export async function down(db: Kysely<PikSlotsDatabase>): Promise<void> {
  await db.schema.dropTable('reviews').execute();
}
