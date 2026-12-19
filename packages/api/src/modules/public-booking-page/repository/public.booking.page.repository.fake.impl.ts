import {
  BusinessDetails,
  InfrastructureError,
  ok,
  PublicBookingPageRepository,
  PublicClass,
  PublicClassSession,
  Result,
  Services,
  TeamMemberDetails,
} from '@pikslots/domain';
import {
  PUBLIC_BOOKING_PAGE_BUSINESS_TEST_DATA,
  PUBLIC_BOOKING_PAGE_SERVICES_TEST_DATA,
  PUBLIC_BOOKING_PAGE_SERVICE_GROUPS_TEST_DATA,
  PUBLIC_BOOKING_PAGE_SERVICE_GROUP_ASSIGNMENTS_TEST_DATA,
  PUBLIC_BOOKING_PAGE_TEAM_MEMBERS_TEST_DATA,
  PUBLIC_BOOKING_PAGE_SERVICE_USER_ASSIGNMENTS_TEST_DATA,
  PUBLIC_BOOKING_PAGE_CLASSES_TEST_DATA,
  PUBLIC_BOOKING_PAGE_CLASS_GROUPS_TEST_DATA,
  PUBLIC_BOOKING_PAGE_CLASS_GROUP_ASSIGNMENTS_TEST_DATA,
  PUBLIC_BOOKING_PAGE_CLASS_SESSIONS_TEST_DATA,
} from './public.booking.page.test.data';

export class PublicBookingPageRepositoryTestImpl implements PublicBookingPageRepository {
  constructor(
    private readonly businesses = PUBLIC_BOOKING_PAGE_BUSINESS_TEST_DATA,
    private readonly services = PUBLIC_BOOKING_PAGE_SERVICES_TEST_DATA,
    private readonly serviceGroups = PUBLIC_BOOKING_PAGE_SERVICE_GROUPS_TEST_DATA,
    private readonly serviceGroupAssignments = PUBLIC_BOOKING_PAGE_SERVICE_GROUP_ASSIGNMENTS_TEST_DATA,
    private readonly teamMembers = PUBLIC_BOOKING_PAGE_TEAM_MEMBERS_TEST_DATA,
    private readonly serviceUserAssignments = PUBLIC_BOOKING_PAGE_SERVICE_USER_ASSIGNMENTS_TEST_DATA,
    private readonly classes = PUBLIC_BOOKING_PAGE_CLASSES_TEST_DATA,
    private readonly classGroups = PUBLIC_BOOKING_PAGE_CLASS_GROUPS_TEST_DATA,
    private readonly classGroupAssignments = PUBLIC_BOOKING_PAGE_CLASS_GROUP_ASSIGNMENTS_TEST_DATA,
    private readonly classSessions = PUBLIC_BOOKING_PAGE_CLASS_SESSIONS_TEST_DATA,
  ) {}

  async findBusinessDetailsByBusinessSlug(
    businessSlug: string,
  ): Promise<Result<BusinessDetails | null, InfrastructureError>> {
    await Promise.resolve('');
    const found = this.businesses.find(
      (b) => b.slug === businessSlug && !b.isDeleted,
    );

    if (!found) return ok(null);

    const { isDeleted, ...businessDetails } = found;
    return ok(businessDetails);
  }

  async findAllServiceDetailsByBusinessId(
    businessId: string,
  ): Promise<Result<Services[], InfrastructureError>> {
    await Promise.resolve('');
    return ok(
      this.services
        .filter((s) => s.businessId === businessId && !s.isDeleted)
        .map(({ businessId: _b, isDeleted: _d, ...service }) => service),
    );
  }

  async findAllServiceGroupDetailsByBusinessId(
    businessId: string,
  ): Promise<Result<{ id: string; name: string }[], InfrastructureError>> {
    await Promise.resolve('');
    return ok(
      this.serviceGroups
        .filter((g) => g.businessId === businessId && !g.isDeleted)
        .map(({ id, name }) => ({ id, name })),
    );
  }

  async findAllServiceGroupAssingmentByBusinessId(
    businessId: string,
  ): Promise<
    Result<
      { id: string; serviceId: string; serviceGroupId: string }[],
      InfrastructureError
    >
  > {
    await Promise.resolve('');
    return ok(
      this.serviceGroupAssignments
        .filter((a) => a.businessId === businessId)
        .map(({ id, serviceId, serviceGroupId }) => ({
          id,
          serviceId,
          serviceGroupId,
        })),
    );
  }

  async findAllTeamMembersByBusinessId(
    businessId: string,
  ): Promise<Result<TeamMemberDetails[], InfrastructureError>> {
    await Promise.resolve('');
    return ok(
      this.teamMembers
        .filter((m) => m.businessId === businessId && !m.isDeleted)
        .map(({ businessId: _b, isDeleted: _d, ...member }) => member),
    );
  }

  async findAllServiceUserAssignmentByBusinessId(
    businessId: string,
  ): Promise<
    Result<
      { id: string; serviceId: string; userId: string }[],
      InfrastructureError
    >
  > {
    await Promise.resolve('');
    return ok(
      this.serviceUserAssignments
        .filter((a) => a.businessId === businessId)
        .map(({ id, serviceId, userId }) => ({ id, serviceId, userId })),
    );
  }

  private sessionsInRange(startIso: string, endIso: string) {
    const start = new Date(startIso).getTime();
    const end = new Date(endIso).getTime();
    return this.classSessions.filter((session) => {
      const startsAt = new Date(session.startTime).getTime();
      return !session.isDeleted && startsAt >= start && startsAt < end;
    });
  }

  async findBookableClassesByBusinessId(
    businessId: string,
    startIso: string,
    endIso: string,
  ): Promise<Result<PublicClass[], InfrastructureError>> {
    await Promise.resolve('');
    const withSessions = new Set(
      this.sessionsInRange(startIso, endIso).map((session) => session.classId),
    );
    return ok(
      this.classes
        .filter(
          (c) =>
            c.businessId === businessId &&
            !c.isDeleted &&
            !c.isHiddenFromBookingPage &&
            withSessions.has(c.id),
        )
        .sort((a, b) => a.title.localeCompare(b.title))
        .map(({ businessId: _b, isDeleted: _d, ...cls }) => cls),
    );
  }

  async findAllClassGroupDetailsByBusinessId(
    businessId: string,
  ): Promise<Result<{ id: string; name: string }[], InfrastructureError>> {
    await Promise.resolve('');
    return ok(
      this.classGroups
        .filter((g) => g.businessId === businessId && !g.isDeleted)
        .map(({ id, name }) => ({ id, name })),
    );
  }

  async findAllClassGroupAssignmentByBusinessId(
    businessId: string,
  ): Promise<
    Result<{ classId: string; classGroupId: string }[], InfrastructureError>
  > {
    await Promise.resolve('');
    return ok(
      this.classGroupAssignments
        .filter((a) => a.businessId === businessId && !a.isDeleted)
        .map(({ classId, classGroupId }) => ({ classId, classGroupId })),
    );
  }

  async findClassByIdForBusiness(
    classId: string,
    businessId: string,
  ): Promise<Result<PublicClass | null, InfrastructureError>> {
    await Promise.resolve('');
    const found = this.classes.find(
      (c) => c.id === classId && c.businessId === businessId && !c.isDeleted,
    );
    if (!found) return ok(null);
    const { businessId: _b, isDeleted: _d, ...cls } = found;
    return ok(cls);
  }

  async findClassSessionsForClass(
    classId: string,
    startIso: string,
    endIso: string,
  ): Promise<Result<PublicClassSession[], InfrastructureError>> {
    await Promise.resolve('');
    return ok(
      this.sessionsInRange(startIso, endIso)
        .filter((session) => session.classId === classId)
        .sort((a, b) => a.startTime.localeCompare(b.startTime))
        .map((session) => ({
          id: session.id,
          startTime: session.startTime,
          endTime: session.endTime,
          cost: session.cost,
          durationInMins: session.durationInMins,
          seats: session.seats,
          seatsLeft: Math.max(0, session.seats - session.guestCount),
          provider: session.provider,
        })),
    );
  }
}
