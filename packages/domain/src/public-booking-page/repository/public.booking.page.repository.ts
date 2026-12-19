import type { InfrastructureError, Result } from '../../shared';
import type {
  BusinessDetails,
  PublicClass,
  PublicClassSession,
  Services,
  TeamMemberDetails,
} from '../public.booking.page.props';

export interface PublicBookingPageRepository {
  findBusinessDetailsByBusinessSlug(
    businessSlug: string,
  ): Promise<Result<BusinessDetails | null, InfrastructureError>>;
  findAllServiceGroupDetailsByBusinessId(
    businessId: string,
  ): Promise<Result<{ id: string; name: string }[], InfrastructureError>>;
  findAllServiceDetailsByBusinessId(
    businessId: string,
  ): Promise<Result<Services[], InfrastructureError>>;
  findAllServiceGroupAssingmentByBusinessId(
    businessId: string,
  ): Promise<
    Result<{ id: string; serviceId: string; serviceGroupId: string }[], InfrastructureError>
  >;
  findAllTeamMembersByBusinessId(
    businessId: string,
  ): Promise<Result<TeamMemberDetails[], InfrastructureError>>;
  findAllServiceUserAssignmentByBusinessId(
    businessId: string,
  ): Promise<Result<{ id: string; serviceId: string; userId: string }[], InfrastructureError>>;
  /**
   * Classes that aren't hidden and have at least one session starting in
   * [startIso, endIso). Classes without an upcoming session aren't listed.
   */
  findBookableClassesByBusinessId(
    businessId: string,
    startIso: string,
    endIso: string,
  ): Promise<Result<PublicClass[], InfrastructureError>>;
  findAllClassGroupDetailsByBusinessId(
    businessId: string,
  ): Promise<Result<{ id: string; name: string }[], InfrastructureError>>;
  findAllClassGroupAssignmentByBusinessId(
    businessId: string,
  ): Promise<Result<{ classId: string; classGroupId: string }[], InfrastructureError>>;
  /** A class of the business, hidden or not. Null when deleted or not found. */
  findClassByIdForBusiness(
    classId: string,
    businessId: string,
  ): Promise<Result<PublicClass | null, InfrastructureError>>;
  /** Sessions of the class starting in [startIso, endIso), oldest first, with seats left. */
  findClassSessionsForClass(
    classId: string,
    startIso: string,
    endIso: string,
  ): Promise<Result<PublicClassSession[], InfrastructureError>>;
}

export const IPublicBookingPageRepository = Symbol('IPublicBookingPageRepository');
