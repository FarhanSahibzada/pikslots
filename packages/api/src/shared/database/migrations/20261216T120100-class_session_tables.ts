import { type Kysely, sql } from 'kysely';
import { PikSlotsDatabase } from '../schema';

/**
 * class_sessions: one scheduled run of a class. title / color_code / cost /
 * duration_in_mins / seats are copied from the class and editable per session,
 * so class_id is ON DELETE SET NULL: deleting a class keeps its sessions.
 *
 * Overlaps are allowed on purpose, so there is no exclusion constraint on
 * user_id + time range.
 *
 * class_session_guests: the customers on a session. Guests are replaced as a
 * whole on edit, so rows are hard-deleted rather than soft-deleted.
 */
export async function up(db: Kysely<PikSlotsDatabase>): Promise<void> {
  await db.schema
    .createTable('class_sessions')
    .addColumn('id', 'uuid', (col) => col.primaryKey().notNull())
    .addColumn('session_ref', 'varchar(50)', (col) => col.notNull())
    .addColumn('business_id', 'uuid', (col) =>
      col.notNull().references('businesses.id').onDelete('cascade'),
    )
    .addColumn('class_id', 'uuid', (col) =>
      col.references('classes.id').onDelete('set null'),
    )
    .addColumn('user_id', 'uuid', (col) =>
      col.notNull().references('users.id').onDelete('restrict'),
    )
    .addColumn('title', 'varchar(255)', (col) => col.notNull())
    .addColumn('color_code', 'varchar(10)', (col) => col.notNull())
    .addColumn('cost', 'integer', (col) => col.notNull())
    .addColumn('duration_in_mins', 'integer', (col) => col.notNull())
    .addColumn('seats', 'integer', (col) => col.notNull())
    .addColumn('start_time', 'timestamptz', (col) => col.notNull())
    .addColumn('end_time', 'timestamptz', (col) => col.notNull())
    .addColumn('label', 'varchar')
    .addColumn('notes', 'varchar')
    .addColumn('video_link', 'varchar')
    // audit
    .addColumn('created_at', 'timestamptz', (col) =>
      col.notNull().defaultTo(sql`now()`),
    )
    .addColumn('created_by', 'uuid', (col) => col.notNull())
    .addColumn('updated_at', 'timestamptz', (col) =>
      col.notNull().defaultTo(sql`now()`),
    )
    .addColumn('updated_by', 'uuid', (col) => col.notNull())
    .addColumn('deleted_at', 'timestamptz', (col) => col.defaultTo(null))
    .addColumn('deleted_by', 'uuid', (col) => col.defaultTo(null))
    .addColumn('is_deleted', 'boolean', (col) => col.notNull().defaultTo(false))
    .addCheckConstraint(
      'chk_class_session_time_range',
      sql`end_time > start_time`,
    )
    .addCheckConstraint('chk_class_session_seats', sql`seats >= 1`)
    .execute();

  await db.schema
    .createIndex('idx_class_session_business_ref')
    .on('class_sessions')
    .columns(['business_id', 'session_ref'])
    .unique()
    .execute();

  await db.schema
    .createIndex('idx_class_session_business_time_active')
    .on('class_sessions')
    .columns(['business_id', 'start_time', 'end_time'])
    .where(sql.ref('is_deleted'), '=', false)
    .execute();

  await db.schema
    .createIndex('idx_class_session_user_id')
    .on('class_sessions')
    .column('user_id')
    .execute();

  await db.schema
    .createIndex('idx_class_session_class_id')
    .on('class_sessions')
    .column('class_id')
    .execute();

  await db.schema
    .createTable('class_session_guests')
    .addColumn('class_session_id', 'uuid', (col) =>
      col.notNull().references('class_sessions.id').onDelete('cascade'),
    )
    .addColumn('customer_id', 'uuid', (col) =>
      col.notNull().references('customers.id').onDelete('restrict'),
    )
    .addColumn('business_id', 'uuid', (col) =>
      col.notNull().references('businesses.id').onDelete('cascade'),
    )
    // The guest's answers to the business's custom fields from the public
    // booking page, as [{ label, type, value }]. Empty for guests added by staff.
    .addColumn('custom_field_answers', 'jsonb', (col) =>
      col.notNull().defaultTo(sql`'[]'::jsonb`),
    )
    .addColumn('created_at', 'timestamptz', (col) =>
      col.notNull().defaultTo(sql`now()`),
    )
    .addColumn('created_by', 'uuid', (col) => col.notNull())
    .addPrimaryKeyConstraint('pk_class_session_guests', [
      'class_session_id',
      'customer_id',
    ])
    .execute();

  await db.schema
    .createIndex('idx_class_session_guest_customer_id')
    .on('class_session_guests')
    .columns(['business_id', 'customer_id'])
    .execute();
}

export async function down(db: Kysely<PikSlotsDatabase>): Promise<void> {
  await db.schema.dropTable('class_session_guests').execute();
  await db.schema.dropTable('class_sessions').execute();
}
