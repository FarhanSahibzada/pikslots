import { ConfigService } from '@nestjs/config';
import { Env } from '../config/env';
import { BullModule } from '@nestjs/bullmq';
import {
  AUDIT_LOG_QUEUE,
  BOOKING_CUSTOMER_NOTIFICATION_QUEUE,
  BOOKING_TEAM_NOTIFICATION_QUEUE,
  CUSTOMER_IMPORT_QUEUE,
  REVIEW_REQUEST_QUEUE,
  PIKSLOT_EVENTS,
} from './jobs/pikslot.events';

export const QUEUE_CONFIG = BullModule.forRootAsync({
  inject: [ConfigService],
  useFactory: (config: ConfigService<Env, true>) => ({
    connection: {
      host: config.get('REDIS_HOST'),
      port: config.get('REDIS_PORT'),
      password: config.get('REDIS_PASSWORD'),
      db: config.get('REDIS_DB'),
    },
    defaultJobOptions: {
      removeOnComplete: true,
      removeOnFail: false,
    },
    settings: {},
  }),
});

export const REGISTERED_QUEUES = BullModule.registerQueue(
  {
    name: PIKSLOT_EVENTS.USER.USER_ASSIGN_TO_BUSINESS,
  },
  {
    name: PIKSLOT_EVENTS.SERVICE_GROUP_ASSIGNMENT.SYNC_SERVICE_SERVICE_GROUPS,
  },
  {
    name: PIKSLOT_EVENTS.SERVICE_GROUP_ASSIGNMENT.SYNC_SERVICE_GROUP_SERVICES,
  },
  {
    name: PIKSLOT_EVENTS.SERVICE_USER_ASSIGNMENT.SYNC_SERVICE_TO_USERS,
  },
  {
    name: PIKSLOT_EVENTS.CLASS_GROUP_ASSIGNMENT.SYNC_CLASS_CLASS_GROUPS,
  },
  {
    name: PIKSLOT_EVENTS.CLASS_GROUP_ASSIGNMENT.SYNC_CLASS_GROUP_CLASSES,
  },
  // audit logs
  {
    name: AUDIT_LOG_QUEUE,
  },
  // team notifications (websocket + email) for booking create / update / cancel
  {
    name: BOOKING_TEAM_NOTIFICATION_QUEUE,
    defaultJobOptions: {
      attempts: 3,
      backoff: { type: 'exponential', delay: 5_000 },
    },
  },
  // customer emails for booking create / update / cancel
  {
    name: BOOKING_CUSTOMER_NOTIFICATION_QUEUE,
    defaultJobOptions: {
      attempts: 3,
      backoff: { type: 'exponential', delay: 5_000 },
    },
  },
  // CSV customer imports; a retry resumes after the last saved chunk
  {
    name: CUSTOMER_IMPORT_QUEUE,
    defaultJobOptions: {
      attempts: 3,
      backoff: { type: 'exponential', delay: 10_000 },
    },
  },
  // review request emails, and the "Request reviews" job that queues them.
  // Jobs use fixed ids to skip a duplicate while one is waiting, so finished
  // jobs must go: a kept job would block its id, and the next request, for
  // good. A failed send has already released its booking for the next scan.
  {
    name: REVIEW_REQUEST_QUEUE,
    defaultJobOptions: {
      attempts: 3,
      backoff: { type: 'exponential', delay: 5_000 },
      removeOnComplete: true,
      removeOnFail: true,
    },
  },
);
