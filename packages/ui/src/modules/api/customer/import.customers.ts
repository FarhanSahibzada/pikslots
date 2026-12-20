import {
	CUSTOMER_ENDPOINTS,
	CUSTOMER_IMPORT_TEMPLATE_COLUMNS,
	type BaseErrorResponse,
	type CreateCustomerImportResponse,
	type CustomerImportResponse,
	type StartCustomerImportResponse
} from '@pikslots/shared';
import { apiClient } from '$lib/http/axios.js';
import { mutationOptions, queryOptions } from '@tanstack/svelte-query';
import axios, { type AxiosError } from 'axios';
import type { PikslotResponse } from '../common/common-models';
import { downloadBlob } from './download.file';

export interface StartCustomerImportInput {
	businessId: string;
	file: File;
	/** Upload progress from 0 to 1. */
	onUploadProgress?: (fraction: number) => void;
}

/**
 * Creates the import, uploads the file to the URL the API signed for it, and
 * starts the background job. Returns the import id to poll.
 */
export const startCustomerImport = async ({
	businessId,
	file,
	onUploadProgress
}: StartCustomerImportInput): Promise<string> => {
	const { data: created } = await apiClient.post<PikslotResponse<CreateCustomerImportResponse>>(
		CUSTOMER_ENDPOINTS.CREATE_IMPORT.replace(':businessId', businessId),
		{ fileName: file.name, size: file.size }
	);
	const { importId, uploadUrl } = created.data;

	// Straight to object storage, not through the API. The content type must
	// match the one the URL was signed with.
	await axios.put(uploadUrl, file, {
		headers: { 'Content-Type': 'text/csv' },
		onUploadProgress: (event) => {
			if (event.total) onUploadProgress?.(event.loaded / event.total);
		}
	});

	await apiClient.post<PikslotResponse<StartCustomerImportResponse>>(
		CUSTOMER_ENDPOINTS.START_IMPORT.replace(':importId', importId)
	);

	return importId;
};

export const startCustomerImportMutationOptions = () =>
	mutationOptions<string, AxiosError<BaseErrorResponse>, StartCustomerImportInput>({
		mutationKey: ['customer-import', 'start'],
		mutationFn: startCustomerImport
	});

export const getCustomerImport = async (importId: string): Promise<CustomerImportResponse> => {
	const { data } = await apiClient.get<PikslotResponse<CustomerImportResponse>>(
		CUSTOMER_ENDPOINTS.FIND_IMPORT.replace(':importId', importId)
	);
	return data.data;
};

export const isCustomerImportRunning = (status: CustomerImportResponse['status'] | undefined) =>
	status === 'awaiting_upload' || status === 'queued' || status === 'processing';

/** Polls every 1.5 s until the import has finished. */
export const getCustomerImportQueryOptions = (importId: string) =>
	queryOptions({
		queryKey: ['customer-import', importId],
		queryFn: () => getCustomerImport(importId),
		refetchInterval: (query) => (isCustomerImportRunning(query.state.data?.status) ? 1500 : false)
	});

/** A header-only CSV with every column the import reads. */
export function downloadCustomerImportTemplate(): void {
	const csv = '﻿' + CUSTOMER_IMPORT_TEMPLATE_COLUMNS.join(',') + '\r\n';
	downloadBlob(
		new Blob([csv], { type: 'text/csv;charset=utf-8' }),
		'customers-import-template.csv'
	);
}
