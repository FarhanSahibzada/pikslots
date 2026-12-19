import { type Kysely, sql } from 'kysely';
import { PikSlotsDatabase } from '../schema';

/**
 * Every guest on a class session gets their own booking reference (e.g.
 * "BK3KX9M2P"), separate from the session's session_ref. It is what the guest
 * sees on the confirmation page and email, for sessions booked from the public
 * booking page as well as guests added from the dashboard.
 *
 * Existing rows are backfilled with a random reference in the same format
 * before the column is made NOT NULL.
 */
export async function up(db: Kysely<PikSlotsDatabase>): Promise<void> {
  await db.schema
    .alterTable('class_session_guests')
    .addColumn('booking_ref', 'varchar(50)')
    .execute();

  await sql`
    UPDATE class_session_guests
    SET booking_ref = 'BK' || upper(substr(md5(random()::text || class_session_id::text || customer_id::text), 1, 7))
    WHERE booking_ref IS NULL
  `.execute(db);

  await db.schema
    .alterTable('class_session_guests')
    .alterColumn('booking_ref', (col) => col.setNotNull())
    .execute();

  await db.schema
    .createIndex('idx_class_session_guest_business_booking_ref')
    .on('class_session_guests')
    .columns(['business_id', 'booking_ref'])
    .unique()
    .execute();
}

export async function down(db: Kysely<PikSlotsDatabase>): Promise<void> {
  await db.schema
    .dropIndex('idx_class_session_guest_business_booking_ref')
    .execute();
  await db.schema
    .alterTable('class_session_guests')
    .dropColumn('booking_ref')
    .execute();
}
