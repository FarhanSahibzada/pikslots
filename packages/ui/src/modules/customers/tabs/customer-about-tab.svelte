<script lang="ts">
	import { m } from '$lib/paraglide/messages';
	import { countryLabel } from '../utils/countries';
	import Phone from '@tabler/icons-svelte/icons/phone';
	import Mail from '@tabler/icons-svelte/icons/mail';
	import BuildingStore from '@tabler/icons-svelte/icons/building-store';
	import MapPin from '@tabler/icons-svelte/icons/map-pin';
	import Copy from '@tabler/icons-svelte/icons/copy';
	import World from '@tabler/icons-svelte/icons/world';
	import BrandInstagram from '@tabler/icons-svelte/icons/brand-instagram';
	import BrandFacebook from '@tabler/icons-svelte/icons/brand-facebook';
	import BrandX from '@tabler/icons-svelte/icons/brand-x';
	import BrandYoutube from '@tabler/icons-svelte/icons/brand-youtube';
	import BrandLinkedin from '@tabler/icons-svelte/icons/brand-linkedin';
	import { toast } from 'svelte-sonner';
	import { goto } from '$app/navigation';
	import type { FullCustomerModel } from '../../api/customer/models/customer-model';
	import { businessStore } from '../../core/store/business.svelte';
	import { createQuery } from '@tanstack/svelte-query';
	import { formatInTimeZone } from '$lib/i18n/locale';
	import { getLatestBookingAnswersQueryOptions } from '../../api/customer/get.latest.booking.answers.query';
	import CustomFieldAnswers from '../../bookings/components/custom-field-answers.svelte';

	let { customer }: { customer: FullCustomerModel } = $props();

	const SOCIAL_ICONS: Record<string, typeof World> = {
		website: World,
		instagram: BrandInstagram,
		facebook: BrandFacebook,
		x: BrandX,
		youtube: BrandYoutube,
		linkedin: BrandLinkedin
	};

	function formatAddress(c: FullCustomerModel): string | null {
		const parts = [c.address, c.city, c.state, countryLabel(c.country)].filter(Boolean);
		if (!parts.length) return null;
		const base = parts.join(', ');
		return c.zipCode ? `${base} - ${c.zipCode}` : base;
	}

	// Each booking keeps its own answers; this shows the ones from the customer's most
	// recently made booking that has any. Every booking's answers are on its own details.
	const latestAnswersQuery = createQuery(() => getLatestBookingAnswersQueryOptions(customer.id));
	const latestAnswers = $derived(latestAnswersQuery.data ?? null);

	const timezone = $derived(
		businessStore.selectedBusiness?.locationDetails.timeZone ||
			Intl.DateTimeFormat().resolvedOptions().timeZone
	);

	function copyToClipboard(text: string) {
		navigator.clipboard.writeText(text);
		toast.success(m.common_copied());
	}
</script>

<div class="flex flex-col gap-0.5">
	<!-- Phone -->
	<div class="flex items-center gap-3 py-2.5">
		<Phone class="size-4 shrink-0 text-muted-foreground" />
		{#if customer.primaryPhone}
			<span class="text-sm">{customer.primaryPhone}</span>
		{:else}
			<!-- eslint-disable svelte/no-navigation-without-resolve -- /home/customers/[id]/edit doesn't exist yet, so resolve() can't type-check this route -->
			<button
				class="text-sm text-primary underline underline-offset-2"
				onclick={() => goto(`/home/customers/${customer.id}/edit`)}
			>
				{m.customers_add_phone()}
			</button>
			<!-- eslint-enable svelte/no-navigation-without-resolve -->
		{/if}
	</div>

	<!-- Email -->
	{#if customer.email}
		<div class="flex items-center gap-3 py-2.5">
			<Mail class="size-4 shrink-0 text-muted-foreground" />
			<span class="text-sm">{customer.email}</span>
		</div>
	{/if}

	<!-- Company -->
	{#if customer.company}
		<div class="flex items-center gap-3 py-2.5">
			<BuildingStore class="size-4 shrink-0 text-muted-foreground" />
			<span class="text-sm">{customer.company}</span>
		</div>
	{/if}

	<!-- Address -->
	{#if formatAddress(customer)}
		<div class="flex items-center gap-3 py-2.5">
			<MapPin class="size-4 shrink-0 text-muted-foreground" />
			<span class="text-sm">{formatAddress(customer)}</span>
		</div>
	{/if}

	<!-- Social links -->
	{#each Object.entries(customer.customerSocialLinks ?? {}) as [key, value] (key)}
		{#if value.length > 0}
			{@const Icon = SOCIAL_ICONS[key] ?? World}
			<div class="group flex items-center justify-start gap-3 py-2.5">
				<Icon class="size-4 shrink-0 text-muted-foreground" />
				<button
					class="truncate text-left text-sm underline underline-offset-2"
					onclick={() => copyToClipboard(value as string)}
					type="button">{value}</button
				>
				<Copy
					class="size-3.5 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100"
				/>
			</div>
		{/if}
	{/each}

	<!-- Answers from the latest booking -->
	{#if latestAnswers}
		<div class="mt-3 flex flex-col gap-2 border-t pt-3">
			<div class="flex flex-col">
				<span class="text-xs font-medium text-muted-foreground">{m.customers_latest_answers()}</span
				>
				<span class="text-xs text-muted-foreground">
					{m.customers_latest_answers_from({
						title: latestAnswers.title,
						date: formatInTimeZone(latestAnswers.startTime, timezone, {
							day: 'numeric',
							month: 'short',
							year: 'numeric'
						})
					})}
				</span>
			</div>
			<CustomFieldAnswers answers={latestAnswers.answers} />
		</div>
	{/if}
</div>
