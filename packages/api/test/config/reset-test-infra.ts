import {
  DeleteObjectsCommand,
  ListObjectsV2Command,
  S3Client,
} from '@aws-sdk/client-s3';
import Redis from 'ioredis';
import { Client } from 'pg';
import { loadTestEnv } from './load-test-env';

/**
 * Wipes everything the e2e suite leaves behind: the Postgres schema, the
 * suite's Redis database (cache, sessions, BullMQ queues) and the S3 bucket.
 * Called before the run so it starts from nothing (the first suite's app boot
 * re-runs every migration), and after it so nothing lingers.
 *
 * Each step refuses to run against anything that doesn't look like test
 * infra, since a wrong env here would destroy dev data.
 */
export async function resetTestInfra(): Promise<void> {
  loadTestEnv();

  if (process.env.NODE_ENV !== 'test') {
    throw new Error(
      `[e2e] Refusing to wipe infra: NODE_ENV is '${process.env.NODE_ENV}', expected 'test'.`,
    );
  }

  await dropDatabaseSchema();
  await flushRedisDatabase();
  await emptyS3Bucket();
}

async function dropDatabaseSchema(): Promise<void> {
  const connectionString = process.env.DATABASE_URL ?? '';
  const database = new URL(connectionString).pathname.slice(1);

  if (!database.endsWith('_test')) {
    throw new Error(
      `[e2e] Refusing to drop the schema of database '${database}': its name must end with '_test'.`,
    );
  }

  const client = new Client({ connectionString });
  await client.connect();
  try {
    await client.query('DROP SCHEMA IF EXISTS public CASCADE');
    await client.query('CREATE SCHEMA public');
  } finally {
    await client.end();
  }
}

async function flushRedisDatabase(): Promise<void> {
  const db = Number(process.env.REDIS_DB);

  if (!Number.isInteger(db) || db === 0) {
    throw new Error(
      `[e2e] Refusing to flush Redis database '${process.env.REDIS_DB}': database 0 belongs to dev.`,
    );
  }

  const redis = new Redis({
    host: process.env.REDIS_HOST,
    port: Number(process.env.REDIS_PORT),
    password: process.env.REDIS_PASSWORD || undefined,
    db,
    maxRetriesPerRequest: 1,
  });
  try {
    await redis.flushdb();
  } finally {
    await redis.quit();
  }
}

async function emptyS3Bucket(): Promise<void> {
  if (process.env.S3_ENABLED !== 'true') return;

  const bucket = process.env.S3_BUCKET_NAME ?? '';

  if (!bucket.endsWith('-test')) {
    throw new Error(
      `[e2e] Refusing to empty S3 bucket '${bucket}': its name must end with '-test'.`,
    );
  }

  const client = new S3Client({
    endpoint: process.env.S3_HOST,
    region: process.env.S3_REGION,
    credentials: {
      accessKeyId: process.env.S3_ACCESS_KEY ?? '',
      secretAccessKey: process.env.S3_SECRET_KEY ?? '',
    },
    forcePathStyle: process.env.S3_FORCED_PATH_STYLE === 'true',
  });

  try {
    let continuationToken: string | undefined;
    do {
      const page = await client.send(
        new ListObjectsV2Command({
          Bucket: bucket,
          ContinuationToken: continuationToken,
        }),
      );
      const keys = (page.Contents ?? []).flatMap((object) =>
        object.Key ? [{ Key: object.Key }] : [],
      );

      if (keys.length > 0) {
        await client.send(
          new DeleteObjectsCommand({
            Bucket: bucket,
            Delete: { Objects: keys, Quiet: true },
          }),
        );
      }

      continuationToken = page.IsTruncated
        ? page.NextContinuationToken
        : undefined;
    } while (continuationToken);
  } catch (error) {
    // The app creates the bucket on first use, so on a fresh machine there is
    // nothing to empty yet.
    if ((error as { name?: string }).name !== 'NoSuchBucket') throw error;
  } finally {
    client.destroy();
  }
}
