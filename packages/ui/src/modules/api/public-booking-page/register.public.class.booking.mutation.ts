import { PUBLIC_BOOKING_PAGE_ENDPOINTS } from '@pikslots/shared';
import type {
	BaseErrorResponse,
	RegisterPublicClassBookingRequest,
	RegisterPublicClassBookingResponse
} from '@pikslots/shared';
import { apiClient } from '$lib/http/axios.js';
import { mutationOptions } from '@tanstack/svelte-query';
import axios, { type AxiosError } from 'axios';
import type { PikslotResponse } from '../common/common-models';

export const registerPublicClassBooking = async (
	input: RegisterPublicClassBookingRequest
): Promise<RegisterPublicClassBookingResponse> => {
	const { data } = await apiClient.post<PikslotResponse<RegisterPublicClassBookingResponse>>(
		PUBLIC_BOOKING_PAGE_ENDPOINTS.REGISTER_CLASS,
		input
	);
	return data.data;
};

export const registerPublicClassBookingMutationOptions = () =>
	mutationOptions<
		RegisterPublicClassBookingResponse,
		AxiosError<BaseErrorResponse>,
		RegisterPublicClassBookingRequest
	>({
		mutationKey: ['register-public-class-booking'],
		mutationFn: registerPublicClassBooking
	});

/** The error `kind` the API sent back, e.g. `class_session_full`. */
export function apiErrorKind(error: unknown): string | null {
	if (!axios.isAxiosError(error)) return null;
	const body = error.response?.data as { kind?: string } | undefined;
	return body?.kind ?? null;
}
