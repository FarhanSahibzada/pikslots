import { BUSINESS_ENDPOINTS } from '@pikslots/shared';
import { apiClient } from '$lib/http/axios.js';
import type {
	BusinessUpdateReviewSettingsInput,
	BusinessUpdateReviewSettingsResult
} from './models/business-model';
import type { PikslotResponse } from '../common/common-models';

export const updateBusinessReviewSettings = async (
	input: BusinessUpdateReviewSettingsInput
): Promise<BusinessUpdateReviewSettingsResult> => {
	const { id, ...reviewSettings } = input;
	const endpoint = BUSINESS_ENDPOINTS.UPDATE_REVIEW_SETTINGS.replace(':id', id);
	const { data } = await apiClient.patch<PikslotResponse<BusinessUpdateReviewSettingsResult>>(
		endpoint,
		reviewSettings
	);
	return data.data;
};
