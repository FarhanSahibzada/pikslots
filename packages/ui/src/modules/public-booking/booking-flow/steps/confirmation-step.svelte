<script lang="ts">
	import { m } from '$lib/paraglide/messages';
	import { safeExternalUrl } from '@pikslots/shared';
	import { intlLocale } from '$lib/i18n/locale';
	import { onMount } from 'svelte';
	import { Button } from '$lib/components/ui/button/index.js';
	import Check from '@tabler/icons-svelte/icons/check';
	import { formatDuration } from '../../utils/format';
	import type { PublicBusiness, PublicService, PublicSlot, PublicTeamMember } from '../../types';

	let {
		service,
		teamMember,
		slot,
		timeZone,
		bookingReference,
		showBookAnotherAppointmentButton,
		business,
		onBookAnother
	}: {
		service: PublicService;
		teamMember: PublicTeamMember | null;
		slot: PublicSlot;
		timeZone: string;
		bookingReference: string;
		business: PublicBusiness;
		showBookAnotherAppointmentButton: boolean;
		onBookAnother: () => void;
	} = $props();

	const formattedDateTime = $derived(
		new Intl.DateTimeFormat(intlLocale(), {
			weekday: 'long',
			month: 'long',
			day: 'numeric',
			hour: 'numeric',
			minute: '2-digit',
			hour12: business.bookingCustomization.timeFormat === '12 hours',
			timeZone
		}).format(new Date(slot.startTime))
	);

	const redirection = $derived(business.bookingLabelOverrides.redirection);
	/** Where to send the customer afterwards, only when it is a real http(s) link. */
	const redirectUrl = $derived(safeExternalUrl(redirection?.link));
	const shouldRedirect = $derived(!!redirection?.label && !!redirectUrl);

	onMount(() => {
		if (!shouldRedirect) return;
		const timeout = setTimeout(() => {
			if (redirectUrl) window.location.href = redirectUrl;
		}, 3000);
		return () => clearTimeout(timeout);
	});
</script>

<div class="flex flex-col items-center gap-4 py-6 text-center">
	<div
		class="flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground"
	>
		<Check size={22} />
	</div>

	<div class="flex flex-col gap-1">
		<h2 class="text-lg font-semibold">{m.public_booking_confirmed()}</h2>
		<p class="text-sm text-muted-foreground">
			{m.public_confirmation_sent({ reference: bookingReference })}
		</p>
	</div>

	<div class="flex w-full max-w-sm flex-col gap-2 border p-4 text-left text-sm">
		<div class="flex justify-between">
			<span class="text-muted-foreground">{m.public_service()}</span>
			<span class="font-medium">{service.title}</span>
		</div>
		<div class="flex justify-between">
			<span class="text-muted-foreground">{m.public_duration()}</span>
			<span class="font-medium">{formatDuration(service.durationInMins)}</span>
		</div>
		<div class="flex justify-between">
			<span class="text-muted-foreground">{m.public_when()}</span>
			<span class="font-medium">{formattedDateTime}</span>
		</div>
		<div class="flex justify-between">
			<span class="text-muted-foreground">{m.public_with()}</span>
			<span class="font-medium">
				{teamMember
					? `${teamMember.name.firstName} ${teamMember.name.lastName}`
					: m.public_any_available()}
			</span>
		</div>
	</div>

	{#if showBookAnotherAppointmentButton}
		<Button
			variant="outline"
			class={` ${
				business.brandApperanceDetails.brandButtonShape.trim() === 'pill'
					? 'rounded-full'
					: business.brandApperanceDetails.brandButtonShape.trim() === 'rounded'
						? 'rounded-xl'
						: 'rounded-none'
			}`}
			style="background-color: {business.brandApperanceDetails.brandColor}"
			onclick={onBookAnother}>{m.public_book_another()}</Button
		>
	{/if}

	{#if shouldRedirect}
		<p class="text-sm text-muted-foreground">
			{m.public_redirecting({ label: redirection.label })}
		</p>
	{/if}
</div>
