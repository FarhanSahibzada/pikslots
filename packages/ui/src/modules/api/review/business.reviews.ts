import { REVIEW_ENDPOINTS } from '@pikslots/shared';
import type {
	BaseErrorResponse,
	FindBusinessReviewsResponse,
	ReplyToReviewResponse,
	RequestBusinessReviewsResponse,
	ReviewStatus,
	UpdateReviewStatusResponse
} from '@pikslots/shared';
import { apiClient } from '$lib/http/axios.js';
import { infiniteQueryOptions, mutationOptions } from '@tanstack/svelte-query';
import type { AxiosError } from 'axios';
import type { PikslotResponse } from '../common/common-models';

/** Every query of a business's reviews starts with this key, for invalidation. */
export const businessReviewsKey = (businessId: string) => ['business-reviews', businessId];

export const getBusinessReviews = async (
	businessId: string,
	status: ReviewStatus | undefined,
	cursor: string | null
): Promise<FindBusinessReviewsResponse> => {
	const { data } = await apiClient.get<PikslotResponse<FindBusinessReviewsResponse>>(
		REVIEW_ENDPOINTS.FIND_BY_BUSINESS.replace(':id', businessId),
		{ params: { status, cursor: cursor ?? undefined } }
	);
	return data.data;
};

/** Settings → Reviews, newest first, a page at a time. */
export const businessReviewsQueryOptions = (businessId: string, status?: ReviewStatus) =>
	infiniteQueryOptions({
		queryKey: [...businessReviewsKey(businessId), status ?? 'all'],
		queryFn: ({ pageParam }) => getBusinessReviews(businessId, status, pageParam),
		initialPageParam: null as string | null,
		getNextPageParam: (last) => last.nextCursor
	});

export interface UpdateReviewStatusVariables {
	reviewId: string;
	status: 'published' | 'hidden';
}

export const updateReviewStatusMutationOptions = () =>
	mutationOptions<
		UpdateReviewStatusResponse,
		AxiosError<BaseErrorResponse>,
		UpdateReviewStatusVariables
	>({
		mutationKey: ['update-review-status'],
		mutationFn: async ({ reviewId, status }) => {
			const { data } = await apiClient.patch<PikslotResponse<UpdateReviewStatusResponse>>(
				REVIEW_ENDPOINTS.UPDATE_STATUS.replace(':reviewId', reviewId),
				{ status }
			);
			return data.data;
		}
	});

export interface ReplyToReviewVariables {
	reviewId: string;
	/** Empty removes the reply. */
	reply: string;
}

export const replyToReviewMutationOptions = () =>
	mutationOptions<ReplyToReviewResponse, AxiosError<BaseErrorResponse>, ReplyToReviewVariables>({
		mutationKey: ['reply-to-review'],
		mutationFn: async ({ reviewId, reply }) => {
			const { data } = await apiClient.put<PikslotResponse<ReplyToReviewResponse>>(
				REVIEW_ENDPOINTS.REPLY.replace(':reviewId', reviewId),
				{ reply }
			);
			return data.data;
		}
	});

export const requestBusinessReviewsMutationOptions = () =>
	mutationOptions<RequestBusinessReviewsResponse, AxiosError<BaseErrorResponse>, string>({
		mutationKey: ['request-business-reviews'],
		mutationFn: async (businessId) => {
			const { data } = await apiClient.post<PikslotResponse<RequestBusinessReviewsResponse>>(
				REVIEW_ENDPOINTS.REQUEST.replace(':id', businessId)
			);
			return data.data;
		}
	});
