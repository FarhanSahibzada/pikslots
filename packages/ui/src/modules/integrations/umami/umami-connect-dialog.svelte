<script lang="ts">
	import { m } from '$lib/paraglide/messages';
	import * as Dialog from '$lib/components/ui/dialog/index.js';
	import { Button } from '$lib/components/ui/button/index.js';
	import { Input } from '$lib/components/ui/input/index.js';
	import { Label } from '$lib/components/ui/label/index.js';
	import { Checkbox } from '$lib/components/ui/checkbox/index.js';
	import { createMutation } from '@tanstack/svelte-query';
	import type { AxiosError } from 'axios';
	import type { BaseErrorResponse } from '@pikslots/shared';
	import { toast } from 'svelte-sonner';
	import { businessStore } from '../../core/store/business.svelte';
	import { updateBusinessAnalytics } from '../../api/business/update.business.analytics.mutation';
	import type {
		BusinessUpdateAnalyticsInput,
		BusinessUpdateAnalyticsResult
	} from '../../api/business/models/business-model';
	import { UMAMI_CLOUD_SCRIPT_URL, isHttpsUrl, isUmamiWebsiteId } from './umami';

	let { open = $bindable(false) }: { open?: boolean } = $props();

	const business = $derived(businessStore.selectedBusiness);
	const saved = $derived(business?.analytics?.umami ?? { websiteId: '', scriptUrl: '' });
	const editing = $derived(saved.websiteId !== '');

	let websiteId = $state('');
	let scriptUrl = $state('');
	let selfHosted = $state(false);

	// Start from what is saved each time the dialog opens.
	$effect(() => {
		if (!open) return;
		websiteId = saved.websiteId;
		scriptUrl = saved.scriptUrl;
		selfHosted = saved.scriptUrl !== '';
	});

	const websiteIdError = $derived(
		websiteId.trim() !== '' && !isUmamiWebsiteId(websiteId)
			? m.integrations_umami_website_id_invalid()
			: null
	);
	const scriptUrlError = $derived(
		selfHosted && scriptUrl.trim() !== '' && !isHttpsUrl(scriptUrl)
			? m.integrations_umami_script_url_invalid()
			: null
	);
	const canSubmit = $derived(
		isUmamiWebsiteId(websiteId) && !scriptUrlError && (!selfHosted || scriptUrl.trim() !== '')
	);

	const mutation = createMutation<
		BusinessUpdateAnalyticsResult,
		AxiosError<BaseErrorResponse>,
		BusinessUpdateAnalyticsInput
	>(() => ({
		mutationFn: updateBusinessAnalytics,
		onSuccess: (data) => {
			businessStore.setSelectedBusiness(data);
			toast.success(m.integrations_umami_saved());
			open = false;
		},
		onError: (error) => {
			toast.error(error.response?.data?.message ?? m.common_save_failed());
		}
	}));

	function handleSubmit(event: SubmitEvent) {
		event.preventDefault();
		if (!business || !canSubmit) return;
		mutation.mutate({
			id: business.id,
			umami: {
				websiteId: websiteId.trim(),
				scriptUrl: selfHosted ? scriptUrl.trim() : ''
			}
		});
	}
</script>

<Dialog.Root bind:open>
	<Dialog.Content class="gap-0 p-0 sm:max-w-md">
		<form onsubmit={handleSubmit} class="flex flex-col">
			<Dialog.Header class="px-6 pt-6 pb-4">
				<Dialog.Title class="text-lg font-semibold">
					{editing ? m.integrations_umami_edit_title() : m.integrations_umami_connect_title()}
				</Dialog.Title>
			</Dialog.Header>

			<div class="flex flex-col gap-5 px-6 pb-2">
				<div class="flex flex-col gap-1.5">
					<Label for="umami-website-id" class="text-sm font-medium">
						{m.integrations_umami_website_id()}
					</Label>
					<p class="text-xs text-muted-foreground">{m.integrations_umami_website_id_hint()}</p>
					<Input
						id="umami-website-id"
						bind:value={websiteId}
						placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
						autocomplete="off"
						spellcheck={false}
						aria-invalid={!!websiteIdError}
						class="mt-1 h-10 font-mono text-sm"
					/>
					{#if websiteIdError}
						<p class="text-xs text-destructive">{websiteIdError}</p>
					{/if}
				</div>

				<div class="flex flex-col gap-3">
					<Label class="flex cursor-pointer items-center gap-2 text-sm font-normal">
						<Checkbox bind:checked={selfHosted} />
						{m.integrations_umami_self_hosted()}
					</Label>

					{#if selfHosted}
						<div class="flex flex-col gap-1.5">
							<Label for="umami-script-url" class="text-sm font-medium">
								{m.integrations_umami_script_url()}
							</Label>
							<p class="text-xs text-muted-foreground">{m.integrations_umami_script_url_hint()}</p>
							<Input
								id="umami-script-url"
								type="url"
								bind:value={scriptUrl}
								placeholder="https://analytics.example.com/script.js"
								autocomplete="off"
								spellcheck={false}
								aria-invalid={!!scriptUrlError}
								class="mt-1 h-10 font-mono text-sm"
							/>
							{#if scriptUrlError}
								<p class="text-xs text-destructive">{scriptUrlError}</p>
							{/if}
						</div>
					{:else}
						<p class="text-xs text-muted-foreground">
							{m.integrations_umami_cloud_note({ url: UMAMI_CLOUD_SCRIPT_URL })}
						</p>
					{/if}
				</div>
			</div>

			<Dialog.Footer class="flex-row justify-end gap-2 px-6 pt-4 pb-6">
				<Button type="button" variant="ghost" class="h-10 px-5" onclick={() => (open = false)}>
					{m.common_cancel()}
				</Button>
				<Button type="submit" class="h-10 px-6" disabled={!canSubmit || mutation.isPending}>
					{#if mutation.isPending}
						{m.common_saving()}
					{:else if editing}
						{m.common_save()}
					{:else}
						{m.integrations_connect()}
					{/if}
				</Button>
			</Dialog.Footer>
		</form>
	</Dialog.Content>
</Dialog.Root>
