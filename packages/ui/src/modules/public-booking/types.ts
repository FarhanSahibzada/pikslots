import type {
	BusinessDetails,
	PublicClass as SharedPublicClass,
	PublicClassGroup as SharedPublicClassGroup,
	PublicClassSession as SharedPublicClassSession,
	Service,
	ServiceGroups,
	SlotResponse,
	TeamMemberDetails
} from '@pikslots/shared';

/**
 * These aliases mirror the real `@pikslots/shared` API response shapes so mock
 * data here is a drop-in replacement target once real public endpoints exist.
 */

export type PublicBusiness = BusinessDetails;

export type PublicService = Service;

export type PublicServiceGroup = ServiceGroups;

export type PublicTeamMember = TeamMemberDetails;

export type PublicSlot = SlotResponse;

export type PublicGalleryPhoto = string[];

export type PublicClass = SharedPublicClass;

export type PublicClassGroup = SharedPublicClassGroup;

export type PublicClassSession = SharedPublicClassSession;
