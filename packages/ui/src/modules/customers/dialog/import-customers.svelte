<script lang="ts">
	import { m } from '$lib/paraglide/messages';
	import * as Dialog from '$lib/components/ui/dialog/index.js';
	import * as Table from '$lib/components/ui/table/index.js';
	import { Button } from '$lib/components/ui/button/index.js';
	import { Badge } from '$lib/components/ui/badge/index.js';
	import { Separator } from '$lib/components/ui/separator/index.js';
	import { createMutation, createQuery, useQueryClient } from '@tanstack/svelte-query';
	import { toast } from 'svelte-sonner';
	import XIcon from '@lucide/svelte/icons/x';
	import { IconFileImport, IconFileSpreadsheet, IconDownload } from '@tabler/icons-svelte';
	import {
		CUSTOMER_CSV_COLUMNS,
		CUSTOMER_IMPORT_IGNORED_COLUMNS,
		CUSTOMER_IMPORT_LIMITS,
		CUSTOMER_IMPORT_REQUIRED_COLUMN,
		isBlankCsvRow,
		normalizeCsvHeader,
		parseCsv
	} from '@pikslots/shared';
	import { businessStore } from '$stores/business.svelte';
	import {
		downloadCustomerImportTemplate,
		getCustomerImportQueryOptions,
		isCustomerImportRunning,
		startCustomerImportMutationOptions
	} from '../../api/customer/import.customers';

	let { open = $bindable(false) }: { open: boolean } = $props();

	const PREVIEW_ROWS = 5;
	const MAX_MB = CUSTOMER_IMPORT_LIMITS.maxBytes / (1024 * 1024);
	const MAX_ROWS = CUSTOMER_IMPORT_LIMITS.maxRows.toLocaleString();

	const IMPORTED_HEADERS = new Set(
		CUSTOMER_CSV_COLUMNS.filter((c) => !CUSTOMER_IMPORT_IGNORED_COLUMNS.includes(c)).map(
			normalizeCsvHeader
		)
	);

	interface Preview {
		file: File;
		columns: { name: string; imported: boolean }[];
		rows: string[][];
		rowCount: number;
		/** Why the file cannot be imported, if it cannot. */
		problem: string | null;
	}

	// ── State ─────────────────────────────────────────────────────────────────

	let fileInput: HTMLInputElement | undefined = $state();
	let dragging = $state(false);
	let reading = $state(false);
	let preview = $state<Preview | null>(null);
	let fileError = $state<string | null>(null);
	let uploadProgress = $state(0);
	let importId = $state<string | null>(null);

	const queryClient = useQueryClient();
	const startMutation = createMutation(() => startCustomerImportMutationOptions());

	const importQuery = createQuery(() => ({
		...getCustomerImportQueryOptions(importId ?? ''),
		enabled: !!importId
	}));

	const result = $derived(importQuery.data ?? null);
	const running = $derived(
		startMutation.isPending || (!!importId && (!result || isCustomerImportRunning(result.status)))
	);
	const step = $derived<'pick' | 'preview' | 'importing' | 'result'>(
		importId || startMutation.isPending
			? running
				? 'importing'
				: 'result'
			: preview
				? 'preview'
				: 'pick'
	);
	const progressPercent = $derived(
		startMutation.isPending
			? Math.round(uploadProgress * 100)
			: result?.totalRows
				? Math.round((result.processedRows / result.totalRows) * 100)
				: 0
	);

	// Refresh the customer list once the job has added customers.
	let refreshedFor: string | null = null;
	$effect(() => {
		if (result?.status === 'completed' && refreshedFor !== result.id) {
			refreshedFor = result.id;
			queryClient.invalidateQueries({ queryKey: ['customers', result.businessId] });
		}
	});

	// ── File handling ─────────────────────────────────────────────────────────

	async function readFile(file: File) {
		fileError = null;
		preview = null;

		if (!file.name.toLowerCase().endsWith('.csv')) {
			fileError = m.customers_import_not_csv();
			return;
		}
		if (file.size > CUSTOMER_IMPORT_LIMITS.maxBytes) {
			fileError = m.customers_import_too_large({ maxMb: MAX_MB });
			return;
		}

		reading = true;
		try {
			const parsed = parseCsv(await file.text());
			if (!parsed.ok) {
				preview = emptyPreview(file, m.customers_import_unclosed_quote({ row: parsed.row }));
				return;
			}

			const [header = [], ...rest] = parsed.rows;
			const dataRows = rest.filter((row) => !isBlankCsvRow(row));
			const columns = header.map((name) => ({
				name: name.trim(),
				imported: IMPORTED_HEADERS.has(normalizeCsvHeader(name))
			}));
			const hasFirstName = header.some(
				(name) => normalizeCsvHeader(name) === normalizeCsvHeader(CUSTOMER_IMPORT_REQUIRED_COLUMN)
			);

			preview = {
				file,
				columns,
				rows: dataRows.slice(0, PREVIEW_ROWS),
				rowCount: dataRows.length,
				problem: !hasFirstName
					? m.customers_import_missing_first_name()
					: dataRows.length === 0
						? m.customers_import_empty()
						: rest.length > CUSTOMER_IMPORT_LIMITS.maxRows
							? m.customers_import_too_many_rows({ maxRows: MAX_ROWS })
							: null
			};
		} catch {
			fileError = m.customers_import_unreadable();
		} finally {
			reading = false;
		}
	}

	function emptyPreview(file: File, problem: string): Preview {
		return { file, columns: [], rows: [], rowCount: 0, problem };
	}

	function onFileChosen(event: Event) {
		const input = event.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		input.value = '';
		if (file) void readFile(file);
	}

	function onDrop(event: DragEvent) {
		event.preventDefault();
		dragging = false;
		const file = event.dataTransfer?.files?.[0];
		if (file) void readFile(file);
	}

	async function startImport() {
		const businessId = businessStore.selectedBusiness?.id;
		if (!preview || preview.problem || !businessId) return;

		uploadProgress = 0;
		try {
			importId = await startMutation.mutateAsync({
				businessId,
				file: preview.file,
				onUploadProgress: (fraction) => (uploadProgress = fraction)
			});
		} catch (error) {
			const message = (error as { response?: { data?: { message?: string } } })?.response?.data
				?.message;
			toast.error(message ?? m.customers_import_start_failed());
		}
	}

	function reset() {
		preview = null;
		fileError = null;
		importId = null;
		uploadProgress = 0;
		startMutation.reset();
	}

	// A running import stays visible when the dialog is reopened.
	$effect(() => {
		if (!open && !running) reset();
	});
</script>

<Dialog.Root bind:open>
	<Dialog.Content
		class="flex max-h-[92svh] w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl"
		showCloseButton={false}
	>
		<!-- Header -->
		<div class="flex items-center justify-between gap-3 px-5 py-4 sm:px-6">
			<div class="flex min-w-0 items-center gap-3">
				<span
					class="flex size-9 shrink-0 items-center justify-center bg-primary/10 text-primary dark:bg-primary/30 dark:text-chart-1"
				>
					<IconFileImport class="size-4.5" />
				</span>
				<div class="min-w-0">
					<Dialog.Title class="text-base font-semibold">{m.customers_import_title()}</Dialog.Title>
					<Dialog.Description class="text-xs text-muted-foreground"
						>{m.customers_import_description()}</Dialog.Description
					>
				</div>
			</div>
			<Dialog.Close>
				{#snippet child({ props })}
					<Button variant="ghost" size="icon-sm" {...props}>
						<XIcon />
						<span class="sr-only">{m.common_close()}</span>
					</Button>
				{/snippet}
			</Dialog.Close>
		</div>

		<Separator />

		<!-- Body -->
		<div class="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-5 py-5 sm:px-6">
			{#if step === 'pick'}
				<button
					type="button"
					class="flex cursor-pointer flex-col items-center justify-center gap-2 border border-dashed px-6 py-10 text-center transition-colors hover:bg-muted/40 {dragging
						? 'border-primary bg-primary/5'
						: 'border-border'}"
					onclick={() => fileInput?.click()}
					ondragover={(event) => {
						event.preventDefault();
						dragging = true;
					}}
					ondragleave={() => (dragging = false)}
					ondrop={onDrop}
					disabled={reading}
				>
					<IconFileSpreadsheet class="size-8 text-muted-foreground" />
					<span class="text-sm font-medium">
						{reading ? m.common_loading() : m.customers_import_drop()}
					</span>
					<span class="text-xs text-muted-foreground">
						{m.customers_import_limits({ maxMb: MAX_MB, maxRows: MAX_ROWS })}
					</span>
				</button>
				<input
					bind:this={fileInput}
					type="file"
					accept=".csv,text/csv"
					class="hidden"
					onchange={onFileChosen}
				/>

				{#if fileError}
					<p class="text-sm text-destructive">{fileError}</p>
				{/if}

				<div class="flex flex-col gap-2 bg-muted/30 p-3 text-xs text-muted-foreground">
					<p>{m.customers_import_template_hint()}</p>
					<Button
						variant="outline"
						size="sm"
						class="w-fit gap-1.5"
						onclick={downloadCustomerImportTemplate}
					>
						<IconDownload class="size-4" />{m.customers_import_template()}
					</Button>
				</div>
			{:else if step === 'preview' && preview}
				<div class="flex items-center justify-between gap-3">
					<div class="min-w-0">
						<p class="truncate text-sm font-medium">{preview.file.name}</p>
						<p class="text-xs text-muted-foreground">
							{m.customers_import_row_count({ count: preview.rowCount.toLocaleString() })}
						</p>
					</div>
					<Button variant="ghost" size="sm" onclick={() => (preview = null)}>
						{m.customers_import_change_file()}
					</Button>
				</div>

				{#if preview.problem}
					<p class="bg-destructive/10 p-3 text-sm text-destructive">{preview.problem}</p>
				{/if}

				{#if preview.columns.length > 0}
					<div class="flex flex-col gap-2">
						<p class="text-xs font-medium text-muted-foreground">{m.customers_import_columns()}</p>
						<div class="flex flex-wrap gap-1.5">
							{#each preview.columns as column, index (index)}
								<Badge
									variant={column.imported ? 'secondary' : 'outline'}
									class={column.imported ? '' : 'text-muted-foreground line-through'}
									title={column.imported ? undefined : m.customers_import_column_ignored()}
								>
									{column.name || '—'}
								</Badge>
							{/each}
						</div>
					</div>
				{/if}

				{#if preview.rows.length > 0}
					<div class="flex flex-col gap-2">
						<p class="text-xs font-medium text-muted-foreground">{m.customers_import_preview()}</p>
						<div class="overflow-x-auto border">
							<Table.Root class="text-xs">
								<Table.Header>
									<Table.Row>
										{#each preview.columns as column, index (index)}
											<Table.Head class="whitespace-nowrap">{column.name}</Table.Head>
										{/each}
									</Table.Row>
								</Table.Header>
								<Table.Body>
									{#each preview.rows as row, rowIndex (rowIndex)}
										<Table.Row>
											{#each preview.columns as _column, index (index)}
												<Table.Cell class="max-w-48 truncate whitespace-nowrap"
													>{row[index] ?? ''}</Table.Cell
												>
											{/each}
										</Table.Row>
									{/each}
								</Table.Body>
							</Table.Root>
						</div>
					</div>
				{/if}
			{:else if step === 'importing'}
				<div class="flex flex-col gap-3 py-6">
					<p class="text-sm font-medium">
						{#if startMutation.isPending}
							{m.customers_import_uploading()}
						{:else if result?.status === 'processing' && result.totalRows}
							{m.customers_import_processing({
								processed: result.processedRows.toLocaleString(),
								total: result.totalRows.toLocaleString()
							})}
						{:else}
							{m.customers_import_queued()}
						{/if}
					</p>
					<div class="h-2 w-full overflow-hidden bg-muted">
						<div
							class="h-full bg-primary transition-[width] duration-500"
							style="width: {progressPercent}%"
						></div>
					</div>
					<p class="text-xs text-muted-foreground">{m.customers_import_background_hint()}</p>
				</div>
			{:else if step === 'result' && result}
				{#if result.status === 'failed'}
					<div class="flex flex-col gap-1 bg-destructive/10 p-3 text-sm text-destructive">
						<p class="font-medium">{m.customers_import_failed_title()}</p>
						{#if result.error}<p>{result.error}</p>{/if}
					</div>
				{:else}
					<p class="text-sm font-medium">{m.customers_import_done()}</p>
				{/if}

				<div class="grid grid-cols-3 gap-2">
					{#each [{ label: m.customers_import_created(), value: result.created }, { label: m.customers_import_skipped(), value: result.skipped }, { label: m.customers_import_failed(), value: result.failed }] as stat (stat.label)}
						<div class="flex flex-col gap-0.5 border p-3">
							<span class="text-xs text-muted-foreground">{stat.label}</span>
							<span class="text-lg font-semibold tabular-nums">{stat.value.toLocaleString()}</span>
						</div>
					{/each}
				</div>

				{#if result.issues.length > 0}
					<div class="flex flex-col gap-2">
						<p class="text-xs font-medium text-muted-foreground">{m.customers_import_issues()}</p>
						<div class="max-h-72 overflow-y-auto border">
							<Table.Root class="text-xs">
								<Table.Header>
									<Table.Row>
										<Table.Head class="w-16">{m.customers_import_issue_row()}</Table.Head>
										<Table.Head class="w-24"></Table.Head>
										<Table.Head>{m.customers_import_issue_reason()}</Table.Head>
									</Table.Row>
								</Table.Header>
								<Table.Body>
									{#each result.issues as issue (issue.row)}
										<Table.Row>
											<Table.Cell class="tabular-nums">{issue.row}</Table.Cell>
											<Table.Cell>
												<Badge variant={issue.kind === 'failed' ? 'destructive' : 'outline'}>
													{issue.kind === 'failed'
														? m.customers_import_failed()
														: m.customers_import_skipped()}
												</Badge>
											</Table.Cell>
											<Table.Cell class="whitespace-normal">{issue.errors.join('; ')}</Table.Cell>
										</Table.Row>
									{/each}
								</Table.Body>
							</Table.Root>
						</div>
						{#if result.issuesTruncated}
							<p class="text-xs text-muted-foreground">
								{m.customers_import_issues_truncated({
									count: result.issues.length.toLocaleString()
								})}
							</p>
						{/if}
					</div>
				{/if}
			{/if}
		</div>

		<!-- Footer -->
		<Separator />
		<div class="flex items-center justify-end gap-2 px-5 py-3 sm:px-6">
			{#if step === 'preview'}
				<Button variant="ghost" onclick={() => (open = false)}>{m.common_cancel()}</Button>
				<Button disabled={!!preview?.problem} onclick={startImport}>
					<IconFileImport class="size-4" />{m.customers_import_start()}
				</Button>
			{:else if step === 'result'}
				<Button variant="ghost" onclick={reset}>{m.customers_import_another()}</Button>
				<Button onclick={() => (open = false)}>{m.common_close()}</Button>
			{:else}
				<Button variant="ghost" onclick={() => (open = false)}>{m.common_close()}</Button>
			{/if}
		</div>
	</Dialog.Content>
</Dialog.Root>
