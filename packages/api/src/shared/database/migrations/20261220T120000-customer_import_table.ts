import { Kysely, sql } from 'kysely';
import { PikSlotsDatabase } from '../schema';

/**
 * One row per CSV import of customers, processed by the customer import job.
 * processed_rows is the resume checkpoint: it is written in the same
 * transaction as each chunk's customers, so a retried job never double counts.
 * business_id cascades: an import is meaningless once its business is gone.
 */
export async function up(db: Kysely<PikSlotsDatabase>): Promise<void> {
  await db.schema
    .createTable('customer_imports')
    .addColumn('id', 'uuid', (col) => col.primaryKey().notNull())
    .addColumn('business_id', 'uuid', (col) =>
      col.notNull().references('businesses.id').onDelete('cascade'),
    )
    .addColumn('created_by', 'uuid', (col) => col.notNull())
    .addColumn(
      'status',
      sql`varchar CHECK (status IN ('awaiting_upload', 'queued', 'processing', 'completed', 'failed'))`,
      (col) => col.notNull(),
    )
    .addColumn('file_key', 'varchar', (col) => col.notNull())
    .addColumn('file_name', 'varchar(255)', (col) => col.notNull())
    .addColumn('total_rows', 'integer')
    .addColumn('processed_rows', 'integer', (col) => col.notNull().defaultTo(0))
    .addColumn('created_count', 'integer', (col) => col.notNull().defaultTo(0))
    .addColumn('skipped_count', 'integer', (col) => col.notNull().defaultTo(0))
    .addColumn('failed_count', 'integer', (col) => col.notNull().defaultTo(0))
    .addColumn('issues', 'jsonb', (col) => col.notNull().defaultTo(sql`'[]'`))
    .addColumn('error', 'varchar')
    .addColumn('created_at', 'timestamptz', (col) =>
      col.notNull().defaultTo(sql`now()`),
    )
    .addColumn('updated_at', 'timestamptz', (col) =>
      col.notNull().defaultTo(sql`now()`),
    )
    .addColumn('finished_at', 'timestamptz')
    .execute();

  await db.schema
    .createIndex('idx_customer_import_business_id_status')
    .on('customer_imports')
    .columns(['business_id', 'status'])
    .execute();
}

export async function down(db: Kysely<PikSlotsDatabase>): Promise<void> {
  await db.schema.dropTable('customer_imports').execute();
}
