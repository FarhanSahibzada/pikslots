import { PUBLIC_BOOKING_PAGE_ENDPOINTS, type PublicClassSessionsResponse } from '@pikslots/shared';
import { apiClient } from '$lib/http/axios.js';
import { queryOptions } from '@tanstack/svelte-query';
import type { PikslotResponse } from '../common/common-models';

export const getPublicClassSessions = async (
	slug: string,
	classId: string
): Promise<PublicClassSessionsResponse> => {
	const url = PUBLIC_BOOKING_PAGE_ENDPOINTS.GET_PUBLIC_CLASS_SESSIONS.replace(
		':businessSlug',
		slug
	).replace(':classId', classId);
	const { data } = await apiClient.get<PikslotResponse<PublicClassSessionsResponse>>(url);
	return data.data;
};

export const getPublicClassSessionsQueryOptions = (slug: string, classId: string) =>
	queryOptions({
		queryKey: ['public-class-sessions', slug, classId],
		queryFn: () => getPublicClassSessions(slug, classId)
	});
