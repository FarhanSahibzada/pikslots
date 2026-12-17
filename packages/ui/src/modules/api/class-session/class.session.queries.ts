import { CLASS_SESSION_ENDPOINTS } from '@pikslots/shared';
import type {
	FindClassSessionByIdResponse,
	FindClassSessionsByBusinessResponse,
	FindClassSessionsByCustomerResponse
} from '@pikslots/shared';
import { apiClient } from '$lib/http/axios.js';
import { queryOptions } from '@tanstack/svelte-query';
import type { PikslotResponse } from '../common/common-models';

/** Query-key roots, so mutations can invalidate every cached list at once. */
export const CLASS_SESSION_QUERY_KEYS = {
	byBusiness: 'class-sessions-by-business',
	byCustomer: 'class-sessions-by-customer',
	byId: 'class-session-by-id'
} as const;

export const getClassSessionsByBusiness = async (
	businessId: string,
	startDateTime: string,
	endDateTime: string,
	userId?: string
): Promise<FindClassSessionsByBusinessResponse> => {
	const url = CLASS_SESSION_ENDPOINTS.FIND_ALL_BY_BUSINESS.replace(':businessId', businessId);
	const params = new URLSearchParams({ startDateTime, endDateTime });
	if (userId) params.set('userId', userId);
	const { data } = await apiClient.get<PikslotResponse<FindClassSessionsByBusinessResponse>>(
		`${url}?${params.toString()}`
	);
	return data.data;
};

/** `userId` narrows the list to one provider. Standard users must pass their own id. */
export const getClassSessionsByBusinessQueryOptions = (
	businessId: string,
	startDateTime: string,
	endDateTime: string,
	userId?: string
) =>
	queryOptions({
		queryKey: [CLASS_SESSION_QUERY_KEYS.byBusiness, businessId, startDateTime, endDateTime, userId],
		queryFn: () => getClassSessionsByBusiness(businessId, startDateTime, endDateTime, userId),
		enabled: !!businessId && !!startDateTime && !!endDateTime
	});

export const getClassSessionsByCustomer = async (
	businessId: string,
	customerId: string
): Promise<FindClassSessionsByCustomerResponse> => {
	const url = CLASS_SESSION_ENDPOINTS.FIND_ALL_BY_BUSINESS_FOR_CUSTOMER.replace(
		':businessId',
		businessId
	).replace(':customerId', customerId);
	const { data } = await apiClient.get<PikslotResponse<FindClassSessionsByCustomerResponse>>(url);
	return data.data;
};

export const getClassSessionsByCustomerQueryOptions = (businessId: string, customerId: string) =>
	queryOptions({
		queryKey: [CLASS_SESSION_QUERY_KEYS.byCustomer, businessId, customerId],
		queryFn: () => getClassSessionsByCustomer(businessId, customerId),
		enabled: !!businessId && !!customerId
	});

export const getClassSessionById = async (
	classSessionId: string
): Promise<FindClassSessionByIdResponse> => {
	const url = CLASS_SESSION_ENDPOINTS.FIND_BY_ID.replace(':classSessionId', classSessionId);
	const { data } = await apiClient.get<PikslotResponse<FindClassSessionByIdResponse>>(url);
	return data.data;
};

export const getClassSessionByIdQueryOptions = (classSessionId: string, enabled = true) =>
	queryOptions({
		queryKey: [CLASS_SESSION_QUERY_KEYS.byId, classSessionId],
		queryFn: () => getClassSessionById(classSessionId),
		enabled: enabled && !!classSessionId
	});
