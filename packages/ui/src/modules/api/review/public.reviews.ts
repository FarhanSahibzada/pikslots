import { REVIEW_ENDPOINTS } from '@pikslots/shared';
import type {
	BaseErrorResponse,
	FindPublishedReviewsResponse,
	RequestReviewLinkResponse,
	ReviewLinkResponse,
	SubmitReviewInput,
	SubmitReviewResponse
} from '@pikslots/shared';
import { apiClient } from '$lib/http/axios.js';
import { infiniteQueryOptions, mutationOptions, queryOptions } from '@tanstack/svelte-query';
import type { AxiosError } from 'axios';
import type { PikslotResponse } from '../common/common-models';

/** The booking page's published reviews, newest first, a page at a time. */
export const publishedReviewsQueryOptions = (businessSlug: string) =>
	infiniteQueryOptions({
		queryKey: ['published-reviews', businessSlug],
		queryFn: async ({ pageParam }) => {
			const { data } = await apiClient.get<PikslotResponse<FindPublishedReviewsResponse>>(
				REVIEW_ENDPOINTS.FIND_PUBLISHED.replace(':businessSlug', businessSlug),
				{ params: { cursor: pageParam ?? undefined } }
			);
			return data.data;
		},
		initialPageParam: null as string | null,
		getNextPageParam: (last) => last.nextCursor
	});

export interface RequestReviewLinkVariables {
	businessSlug: string;
	email: string;
}

/** "Write a review": emails the customer a review link. */
export const requestReviewLinkMutationOptions = () =>
	mutationOptions<
		RequestReviewLinkResponse,
		AxiosError<BaseErrorResponse>,
		RequestReviewLinkVariables
	>({
		mutationKey: ['request-review-link'],
		mutationFn: async ({ businessSlug, email }) => {
			const { data } = await apiClient.post<PikslotResponse<RequestReviewLinkResponse>>(
				REVIEW_ENDPOINTS.REQUEST_LINK.replace(':businessSlug', businessSlug),
				{ email }
			);
			return data.data;
		}
	});

/** What the link in a review email is for. Fails with 410 when it can't be used. */
export const reviewLinkQueryOptions = (token: string) =>
	queryOptions<ReviewLinkResponse, AxiosError<BaseErrorResponse>>({
		queryKey: ['review-link', token],
		queryFn: async () => {
			const { data } = await apiClient.get<PikslotResponse<ReviewLinkResponse>>(
				REVIEW_ENDPOINTS.FIND_LINK.replace(':token', encodeURIComponent(token))
			);
			return data.data;
		},
		retry: false
	});

export const submitReviewMutationOptions = (token: string) =>
	mutationOptions<SubmitReviewResponse, AxiosError<BaseErrorResponse>, SubmitReviewInput>({
		mutationKey: ['submit-review', token],
		mutationFn: async (input) => {
			const { data } = await apiClient.post<PikslotResponse<SubmitReviewResponse>>(
				REVIEW_ENDPOINTS.SUBMIT.replace(':token', encodeURIComponent(token)),
				input
			);
			return data.data;
		}
	});
