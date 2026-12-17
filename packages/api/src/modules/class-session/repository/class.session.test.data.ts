import { ClassSession } from '@pikslots/domain';

function session(
  input: Parameters<typeof ClassSession.create>[0],
): ClassSession {
  const result = ClassSession.create(input);
  if (!result.ok) throw new Error('invalid class session test data');
  return result.value;
}

const now = new Date();

export const CLASS_SESSION_TEST_DATA: ClassSession[] = [
  // ── business-1, run by user-standard-1, 2 of 3 seats taken ─────────────────
  session({
    id: 'class-session-yoga-1',
    sessionRef: 'CS0000001',
    businessId: 'business-1',
    classId: 'class-yoga-1',
    userId: 'user-standard-1',
    title: 'Morning Yoga Flow',
    colorCode: '#0d9488',
    cost: 20,
    durationInMins: 60,
    seats: 3,
    startTime: '2026-12-16T09:00:00.000Z',
    endTime: '2026-12-16T10:00:00.000Z',
    label: 'Confirmed',
    notes: 'Bring a mat',
    guestCustomerIds: ['customer-1', 'customer-2'],
    createdBy: 'user-business-owner-1',
  }),
  // ── business-1, run by user-admin-1, overlapping the session above ────────
  session({
    id: 'class-session-pilates-1',
    sessionRef: 'CS0000002',
    businessId: 'business-1',
    classId: 'class-pilates-1',
    userId: 'user-admin-1',
    title: 'Reformer Pilates',
    colorCode: '#7c3aed',
    cost: 35,
    durationInMins: 45,
    seats: 1,
    startTime: '2026-12-16T09:30:00.000Z',
    endTime: '2026-12-16T10:15:00.000Z',
    guestCustomerIds: ['customer-2'],
    createdBy: 'user-admin-1',
  }),
  // ── business-2 ─────────────────────────────────────────────────────────────
  session({
    id: 'class-session-business-2-1',
    sessionRef: 'CS0000003',
    businessId: 'business-2',
    classId: 'class-business-2-1',
    userId: 'user-business-owner-2',
    title: 'Spin',
    colorCode: '#0d9488',
    cost: 18,
    durationInMins: 50,
    seats: 25,
    startTime: '2026-12-17T09:00:00.000Z',
    endTime: '2026-12-17T09:50:00.000Z',
    guestCustomerIds: ['customer-business-2-1'],
    createdBy: 'user-business-owner-2',
  }),
  // ── soft deleted ───────────────────────────────────────────────────────────
  ClassSession.reconstitute({
    id: 'class-session-deleted-1',
    sessionRef: 'CS0000004',
    businessId: 'business-1',
    classId: 'class-yoga-1',
    userId: 'user-standard-1',
    title: 'Morning Yoga Flow',
    colorCode: '#0d9488',
    cost: 20,
    durationInMins: 60,
    seats: 10,
    startTime: '2026-12-18T09:00:00.000Z',
    endTime: '2026-12-18T10:00:00.000Z',
    label: null,
    notes: null,
    videoLink: null,
    guestCustomerIds: ['customer-1'],
    createdAt: now,
    createdBy: 'user-business-owner-1',
    updatedAt: now,
    updatedBy: 'user-admin-1',
    deletedAt: now,
    deletedBy: 'user-admin-1',
    isDeleted: true,
  }),
];
