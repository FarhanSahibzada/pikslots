import { CUSTOMER_ENDPOINTS, type FindLatestBookingAnswersResponse } from '@pikslots/shared';
import { apiClient } from '$lib/http/axios.js';
import { queryOptions } from '@tanstack/svelte-query';
import type { PikslotResponse } from '../common/common-models';

/** The custom field answers of the customer's most recently made booking that has any, or null. */
export const getLatestBookingAnswers = async (
	customerId: string
): Promise<FindLatestBookingAnswersResponse> => {
	const url = CUSTOMER_ENDPOINTS.FIND_LATEST_BOOKING_ANSWERS.replace(':customerId', customerId);
	const { data } = await apiClient.get<PikslotResponse<FindLatestBookingAnswersResponse>>(url);
	return data.data;
};

export const getLatestBookingAnswersQueryOptions = (customerId: string) =>
	queryOptions({
		queryKey: ['customer-latest-booking-answers', customerId],
		queryFn: () => getLatestBookingAnswers(customerId)
	});
