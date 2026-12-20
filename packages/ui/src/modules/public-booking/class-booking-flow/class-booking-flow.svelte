<script lang="ts">
	import { m } from '$lib/paraglide/messages';
	import ArrowLeft from '@tabler/icons-svelte/icons/arrow-left';
	import X from '@tabler/icons-svelte/icons/x';
	import { LoaderCircle } from '@lucide/svelte';
	import { toast } from 'svelte-sonner';
	import { createMutation, createQuery, useQueryClient } from '@tanstack/svelte-query';
	import type { PublicBookingContact } from '@pikslots/shared';
	import ContactDetailsStep from '../booking-flow/steps/contact-details-step.svelte';
	import type { ContactDetails } from '../booking-flow/booking-flow-state.svelte';
	import SelectSessionStep from './select-session-step.svelte';
	import ClassSummaryCard from './class-summary-card.svelte';
	import ClassConfirmationStep from './class-confirmation-step.svelte';
	import { getPublicClassSessionsQueryOptions } from '../../api/public-booking-page/get.public.class.sessions.query';
	import {
		apiErrorKind,
		registerPublicClassBookingMutationOptions
	} from '../../api/public-booking-page/register.public.class.booking.mutation';
	import type { PublicBusiness, PublicClassSession } from '../types';
	import { onMount } from 'svelte';
	import { revenueOf, track } from '../utils/analytics';

	let {
		slug,
		classId,
		business,
		onClose
	}: {
		slug: string;
		classId: string;
		business: PublicBusiness;
		onClose: () => void;
	} = $props();

	type Step = 'session' | 'contact' | 'confirmation';

	let step = $state<Step>('session');
	let selectedSession = $state<PublicClassSession | null>(null);
	let bookingReference = $state<string | null>(null);
	let contact = $state<ContactDetails>({
		firstName: '',
		lastName: '',
		email: '',
		phone: '',
		address: '',
		customFields: {}
	});

	const queryClient = useQueryClient();
	// Works for classes hidden from the booking page too, so a shared `/class/{id}` link books.
	const sessionsQuery = createQuery(() => getPublicClassSessionsQueryOptions(slug, classId));
	const registerMutation = createMutation(() => registerPublicClassBookingMutationOptions());

	const cls = $derived(sessionsQuery.data?.class);
	const sessions = $derived(sessionsQuery.data?.sessions ?? []);

	// Opened from the class list or straight from a shared `/class/{id}` link.
	onMount(() => track('booking_start', { from: 'class' }));

	function handleSelectSession(session: PublicClassSession) {
		track('class_session_selected', { class: cls?.title ?? '' });
		selectedSession = session;
		step = 'contact';
	}

	async function submitBooking(
		guest: PublicBookingContact,
		termsAccepted?: boolean
	): Promise<string | null> {
		const session = selectedSession!;
		try {
			const result = await registerMutation.mutateAsync({
				businessId: business.id,
				classSessionId: session.id,
				contact: guest,
				termsAccepted
			});
			track('class_booking_completed', {
				class: cls?.title ?? '',
				...revenueOf(session.cost, business.locationDetails.currency)
			});
			void queryClient.invalidateQueries({ queryKey: ['public-class-sessions', slug] });
			return result.bookingRef;
		} catch (error) {
			const kind = apiErrorKind(error);
			track('class_booking_failed', { class: cls?.title ?? '', ...(kind ? { reason: kind } : {}) });
			// Someone took the last seat while this guest was typing: show the fresh seat counts.
			if (kind === 'class_session_full') {
				toast.error(m.public_class_just_filled());
				selectedSession = null;
				step = 'session';
				await sessionsQuery.refetch();
				return null;
			}
			throw error;
		}
	}

	function handleBooked(reference: string) {
		bookingReference = reference;
		step = 'confirmation';
	}

	function handleBack() {
		if (step === 'contact') {
			step = 'session';
			return;
		}
		onClose();
	}
</script>

<div class="flex flex-col gap-6">
	<div class="flex items-center justify-between">
		{#if step !== 'confirmation'}
			<button
				type="button"
				onclick={handleBack}
				class="flex cursor-pointer items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
			>
				<ArrowLeft size={16} />
				{m.common_back()}
			</button>
			<button
				type="button"
				onclick={onClose}
				class="cursor-pointer text-muted-foreground hover:text-foreground"
			>
				<X size={18} />
			</button>
		{/if}
	</div>

	{#if sessionsQuery.isPending}
		<div class="flex items-center justify-center py-16">
			<LoaderCircle class="h-6 w-6 animate-spin text-muted-foreground" />
		</div>
	{:else if sessionsQuery.isError || !cls}
		<div class="flex flex-col items-center justify-center gap-2 py-16 text-center">
			<p class="text-xl font-medium text-muted-foreground">{m.public_class_not_found()}</p>
			<p class="text-xs text-muted-foreground/80">{m.public_class_not_found_hint()}</p>
		</div>
	{:else if step === 'session'}
		<SelectSessionStep
			{cls}
			{sessions}
			{business}
			refreshing={sessionsQuery.isFetching}
			onSelect={handleSelectSession}
		/>
	{:else if step === 'contact' && selectedSession}
		{@const session = selectedSession}
		<ContactDetailsStep
			{contact}
			{business}
			fields={business.bookingContactFields}
			brandColor={business.brandApperanceDetails.brandColor}
			buttonShape={business.brandApperanceDetails.brandButtonShape}
			submit={submitBooking}
			onSubmit={handleBooked}
		>
			{#snippet summary()}
				<ClassSummaryCard {business} {cls} {session} />
			{/snippet}
		</ContactDetailsStep>
	{:else if step === 'confirmation' && selectedSession && bookingReference}
		<ClassConfirmationStep
			{cls}
			session={selectedSession}
			{bookingReference}
			{business}
			onBookAnother={onClose}
		/>
	{/if}
</div>
