import { BUSINESS_ENDPOINTS } from '@pikslots/shared';
import { apiClient } from '$lib/http/axios.js';
import type {
	BusinessUpdateAnalyticsInput,
	BusinessUpdateAnalyticsResult
} from './models/business-model';
import type { PikslotResponse } from '../common/common-models';

export const updateBusinessAnalytics = async (
	input: BusinessUpdateAnalyticsInput
): Promise<BusinessUpdateAnalyticsResult> => {
	const { id, ...analytics } = input;
	const endpoint = BUSINESS_ENDPOINTS.UPDATE_ANALYTICS.replace(':id', id);
	const { data } = await apiClient.patch<PikslotResponse<BusinessUpdateAnalyticsResult>>(
		endpoint,
		analytics
	);
	return data.data;
};
