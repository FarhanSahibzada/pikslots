import { CLASS_SESSION_ENDPOINTS } from '@pikslots/shared';
import type {
	BaseErrorResponse,
	DeleteClassSessionResponse,
	EditClassSessionRequest,
	EditClassSessionResponse,
	RegisterClassSessionRequest,
	RegisterClassSessionResponse
} from '@pikslots/shared';
import { apiClient } from '$lib/http/axios.js';
import { mutationOptions, type QueryClient } from '@tanstack/svelte-query';
import type { AxiosError } from 'axios';
import type { PikslotResponse } from '../common/common-models';
import { CLASS_SESSION_QUERY_KEYS } from './class.session.queries';

export const registerClassSession = async (
	input: RegisterClassSessionRequest
): Promise<RegisterClassSessionResponse> => {
	const { data } = await apiClient.post<PikslotResponse<RegisterClassSessionResponse>>(
		CLASS_SESSION_ENDPOINTS.REGISTER,
		input
	);
	return data.data;
};

export const registerClassSessionMutationOptions = () =>
	mutationOptions<
		RegisterClassSessionResponse,
		AxiosError<BaseErrorResponse>,
		RegisterClassSessionRequest
	>({
		mutationKey: ['register-class-session'],
		mutationFn: registerClassSession
	});

export const editClassSession = async (
	classSessionId: string,
	input: EditClassSessionRequest
): Promise<EditClassSessionResponse> => {
	const url = CLASS_SESSION_ENDPOINTS.EDIT.replace(':classSessionId', classSessionId);
	const { data } = await apiClient.patch<PikslotResponse<EditClassSessionResponse>>(url, input);
	return data.data;
};

export const editClassSessionMutationOptions = () =>
	mutationOptions<
		EditClassSessionResponse,
		AxiosError<BaseErrorResponse>,
		{ classSessionId: string; input: EditClassSessionRequest }
	>({
		mutationKey: ['edit-class-session'],
		mutationFn: ({ classSessionId, input }) => editClassSession(classSessionId, input)
	});

export const deleteClassSession = async (
	classSessionId: string
): Promise<DeleteClassSessionResponse> => {
	const url = CLASS_SESSION_ENDPOINTS.DELETE.replace(':classSessionId', classSessionId);
	const { data } = await apiClient.delete<PikslotResponse<DeleteClassSessionResponse>>(url);
	return data.data;
};

export const deleteClassSessionMutationOptions = () =>
	mutationOptions<DeleteClassSessionResponse, AxiosError<BaseErrorResponse>, string>({
		mutationKey: ['delete-class-session'],
		mutationFn: deleteClassSession
	});

/** Refetches every class-session list and detail after a change. */
export const invalidateClassSessions = (queryClient: QueryClient) =>
	Promise.all(
		Object.values(CLASS_SESSION_QUERY_KEYS).map((key) =>
			queryClient.invalidateQueries({ queryKey: [key] })
		)
	);
