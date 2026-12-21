<script lang="ts">
	import { m } from '$lib/paraglide/messages';
	import * as Tabs from '$lib/components/ui/tabs/index.js';
	import * as Dialog from '$lib/components/ui/dialog/index.js';
	import { Button } from '$lib/components/ui/button/index.js';
	import { Switch } from '$lib/components/ui/switch/index.js';
	import { Input } from '$lib/components/ui/input/index.js';
	import * as Select from '$lib/components/ui/select/index.js';
	import StarRating from '$lib/components/star-rating.svelte';
	import InfoCircle from '@tabler/icons-svelte/icons/info-circle';
	import { createInfiniteQuery, createMutation } from '@tanstack/svelte-query';
	import type { AxiosError } from 'axios';
	import {
		REVIEW_SEND_AFTER_MAX_MINUTES,
		type BaseErrorResponse,
		type ReviewSendAfterUnit,
		type ReviewStatus
	} from '@pikslots/shared';
	import { toast } from 'svelte-sonner';
	import { businessStore } from '../../core/store/business.svelte';
	import { updateBusinessReviewSettings } from '../../api/business/update.business.review.settings.mutation';
	import type {
		BusinessUpdateReviewSettingsInput,
		BusinessUpdateReviewSettingsResult
	} from '../../api/business/models/business-model';
	import {
		businessReviewsQueryOptions,
		requestBusinessReviewsMutationOptions
	} from '../../api/review/business.reviews';
	import ReviewList from './review-list.svelte';

	const business = $derived(businessStore.selectedBusiness);

	// The unfiltered first page carries the counts for the whole business.
	const summaryQuery = createInfiniteQuery(() => ({
		...businessReviewsQueryOptions(business?.id ?? ''),
		enabled: !!business
	}));
	const summary = $derived(summaryQuery.data?.pages[0]?.summary);

	type Filter = 'all' | ReviewStatus;
	let filter = $state<Filter>('all');

	const filters = $derived<{ value: Filter; label: string; count: number }[]>([
		{ value: 'all', label: m.reviews_filter_all(), count: summary?.totalCount ?? 0 },
		{ value: 'pending', label: m.reviews_status_pending(), count: summary?.pendingCount ?? 0 },
		{
			value: 'published',
			label: m.reviews_status_published(),
			count: summary?.publishedCount ?? 0
		},
		{ value: 'hidden', label: m.reviews_status_hidden(), count: summary?.hiddenCount ?? 0 }
	]);

	// ── Request reviews ────────────────────────────────────────────
	let requestOpen = $state(false);

	const requestMutation = createMutation(() => ({
		...requestBusinessReviewsMutationOptions(),
		onSuccess: () => {
			requestOpen = false;
			toast.success(m.reviews_request_queued());
		},
		onError: (error) => {
			toast.error(error.response?.data?.message ?? m.reviews_request_failed());
		}
	}));

	// ── Preferences ────────────────────────────────────────────────
	let sendReviewEmails = $state(false);
	// A number input binds a number, or null while empty
	let sendAfterValue = $state<number | null>(1);
	let sendAfterUnit = $state<ReviewSendAfterUnit>('hours');
	let autoPublish = $state(false);

	const sendAfterUnits: { value: ReviewSendAfterUnit; label: string; minutes: number }[] = [
		{ value: 'minutes', label: m.unit_minutes(), minutes: 1 },
		{ value: 'hours', label: m.unit_hours(), minutes: 60 },
		{ value: 'days', label: m.unit_days(), minutes: 24 * 60 }
	];

	// An API older than this page sends no wait; it used 1 hour
	const savedSendAfter = $derived(
		business?.reviewSettings.sendAfter ?? { value: 1, unit: 'hours' as const }
	);

	function loadSettings() {
		if (!business) return;
		sendReviewEmails = business.reviewSettings.sendReviewEmails;
		sendAfterValue = savedSendAfter.value;
		sendAfterUnit = savedSendAfter.unit;
		autoPublish = business.reviewSettings.autoPublish;
	}

	$effect(loadSettings);

	// A whole number from 0 (as soon as the booking ends) up to 30 days.
	const sendAfterValid = $derived.by(() => {
		const value = sendAfterValue;
		const perUnit = sendAfterUnits.find((u) => u.value === sendAfterUnit)?.minutes ?? 0;
		return (
			typeof value === 'number' &&
			Number.isInteger(value) &&
			value >= 0 &&
			value * perUnit <= REVIEW_SEND_AFTER_MAX_MINUTES
		);
	});

	const isDirty = $derived(
		!!business &&
			(sendReviewEmails !== business.reviewSettings.sendReviewEmails ||
				sendAfterValue !== savedSendAfter.value ||
				sendAfterUnit !== savedSendAfter.unit ||
				autoPublish !== business.reviewSettings.autoPublish)
	);

	const settingsMutation = createMutation<
		BusinessUpdateReviewSettingsResult,
		AxiosError<BaseErrorResponse>,
		BusinessUpdateReviewSettingsInput
	>(() => ({
		mutationFn: updateBusinessReviewSettings,
		onSuccess: (updated) => {
			businessStore.setSelectedBusiness(updated);
			toast.success(m.reviews_settings_saved());
		},
		onError: (error) => {
			toast.error(error.response?.data?.message ?? m.common_save_failed());
		}
	}));

	function saveSettings() {
		if (!business || !sendAfterValid) return;
		settingsMutation.mutate({
			id: business.id,
			sendReviewEmails,
			sendAfter: { value: sendAfterValue ?? 0, unit: sendAfterUnit },
			autoPublish
		});
	}

	function resetSettings() {
		loadSettings();
	}
</script>

<div class="flex flex-col">
	<!-- Page header -->
	<div class="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-4 sm:px-6">
		<h1 class="text-base font-semibold">{m.reviews_title()}</h1>
		<Button size="sm" variant="outline" disabled={!business} onclick={() => (requestOpen = true)}>
			{m.reviews_request()}
		</Button>
	</div>

	<div class="flex flex-col px-6 py-4">
		<Tabs.Root value="reviews" class="flex flex-col">
			<Tabs.List
				variant="line"
				class="h-auto justify-start rounded-none border-b bg-transparent pb-0"
			>
				<Tabs.Trigger
					value="reviews"
					class="cursor-pointer rounded-none px-3 text-muted-foreground"
				>
					{m.reviews_title()}
				</Tabs.Trigger>
				<Tabs.Trigger
					value="preferences"
					class="cursor-pointer rounded-none px-3 text-muted-foreground"
				>
					{m.reviews_preferences()}
				</Tabs.Trigger>
			</Tabs.List>

			<!-- Reviews tab -->
			<Tabs.Content value="reviews" class="mt-0">
				{#if business && summary && summary.totalCount === 0}
					<div class="flex flex-col items-center justify-center gap-2 py-32 text-center">
						<InfoCircle size={24} class="text-muted-foreground" />
						<span class="text-xs font-semibold">{m.reviews_empty_title()}</span>
						<span class="text-xs text-muted-foreground">{m.reviews_empty_description()}</span>
						<Button variant="outline" class="mt-2" onclick={() => (requestOpen = true)}>
							{m.reviews_request()}
						</Button>
					</div>
				{:else if business}
					<div class="flex w-full max-w-3xl flex-col gap-4 py-4">
						{#if summary}
							<div class="flex flex-wrap items-center gap-x-4 gap-y-1 border p-4">
								<span class="text-2xl font-semibold">
									{summary.averageRating?.toFixed(1) ?? '–'}
								</span>
								<div class="flex flex-col gap-0.5">
									<StarRating
										rating={summary.averageRating ?? 0}
										label={m.reviews_average()}
										size={16}
									/>
									<span class="text-xs text-muted-foreground">
										{m.reviews_published_count({ count: summary.publishedCount })}
									</span>
								</div>
								<span class="text-xs text-muted-foreground sm:ml-auto">
									{m.reviews_published_note()}
								</span>
							</div>
						{/if}

						<div class="flex flex-wrap gap-1" role="group">
							{#each filters as option (option.value)}
								<Button
									size="sm"
									variant={filter === option.value ? 'secondary' : 'ghost'}
									aria-pressed={filter === option.value}
									onclick={() => (filter = option.value)}
								>
									{option.label}
									<span class="text-muted-foreground">{option.count}</span>
								</Button>
							{/each}
						</div>

						{#key filter}
							<ReviewList
								businessId={business.id}
								timeZone={business.locationDetails.timeZone ||
									Intl.DateTimeFormat().resolvedOptions().timeZone}
								status={filter === 'all' ? undefined : filter}
							/>
						{/key}
					</div>
				{/if}
			</Tabs.Content>

			<!-- Preferences tab -->
			<Tabs.Content value="preferences" class="mt-0">
				<div class="flex w-full max-w-3xl flex-col gap-6 py-4">
					<div class="flex flex-col gap-3">
						<span class="text-xs font-semibold">{m.reviews_automate()}</span>

						<div class="flex items-start gap-3">
							<Switch
								id="send-review-emails"
								bind:checked={sendReviewEmails}
								class="mt-0.5"
								disabled={!business}
							/>
							<label for="send-review-emails" class="flex flex-col gap-0.5">
								<span class="text-xs font-medium">{m.reviews_send_emails()}</span>
								<span class="text-xs text-muted-foreground">{m.reviews_send_emails_hint()}</span>
							</label>
						</div>

						<div class="flex flex-col gap-1 pl-12">
							<span class="text-xs font-medium" id="review-send-after-label">
								{m.reviews_send_after()}
							</span>
							<div class="flex items-center gap-2">
								<Input
									type="number"
									min="0"
									step="1"
									inputmode="numeric"
									bind:value={sendAfterValue}
									disabled={!business || !sendReviewEmails}
									aria-labelledby="review-send-after-label"
									aria-invalid={!sendAfterValid}
									class="w-20 text-xs"
								/>
								<Select.Root
									type="single"
									bind:value={sendAfterUnit}
									disabled={!business || !sendReviewEmails}
								>
									<Select.Trigger class="w-28 text-xs" aria-labelledby="review-send-after-label">
										{sendAfterUnits.find((u) => u.value === sendAfterUnit)?.label ?? sendAfterUnit}
									</Select.Trigger>
									<Select.Content>
										{#each sendAfterUnits as unit (unit.value)}
											<Select.Item value={unit.value}>{unit.label}</Select.Item>
										{/each}
									</Select.Content>
								</Select.Root>
							</div>
							{#if !sendAfterValid}
								<span class="text-xs text-destructive" role="alert">
									{m.reviews_send_after_invalid()}
								</span>
							{/if}
						</div>

						<div class="flex items-start gap-3">
							<Switch
								id="auto-publish-reviews"
								bind:checked={autoPublish}
								class="mt-0.5"
								disabled={!business}
							/>
							<label for="auto-publish-reviews" class="flex flex-col gap-0.5">
								<span class="text-xs font-medium">{m.reviews_auto_publish()}</span>
								<span class="text-xs text-muted-foreground">{m.reviews_auto_publish_hint()}</span>
							</label>
						</div>
					</div>

					<div class="flex items-center gap-2">
						<Button
							variant="outline"
							size="sm"
							onclick={resetSettings}
							disabled={!isDirty || settingsMutation.isPending}
						>
							{m.common_cancel()}
						</Button>
						<Button
							size="sm"
							onclick={saveSettings}
							disabled={!isDirty || !sendAfterValid || settingsMutation.isPending}
						>
							{settingsMutation.isPending ? m.common_saving() : m.common_save()}
						</Button>
					</div>
				</div>
			</Tabs.Content>
		</Tabs.Root>
	</div>
</div>

<Dialog.Root bind:open={requestOpen}>
	<Dialog.Content class="max-w-sm" showCloseButton={false}>
		<Dialog.Header>
			<Dialog.Title class="text-sm font-semibold">{m.reviews_request_confirm_title()}</Dialog.Title>
			<Dialog.Description class="text-xs text-muted-foreground">
				{m.reviews_request_confirm_description()}
			</Dialog.Description>
		</Dialog.Header>
		<Dialog.Footer class="flex justify-end gap-2">
			<Button
				variant="outline"
				size="sm"
				disabled={requestMutation.isPending}
				onclick={() => (requestOpen = false)}
			>
				{m.common_cancel()}
			</Button>
			<Button
				size="sm"
				disabled={!business || requestMutation.isPending}
				onclick={() => business && requestMutation.mutate(business.id)}
			>
				{m.reviews_request_confirm()}
			</Button>
		</Dialog.Footer>
	</Dialog.Content>
</Dialog.Root>
