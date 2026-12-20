<script lang="ts">
	import { m } from '$lib/paraglide/messages';
	import { Button } from '$lib/components/ui/button/index.js';
	import ChevronDown from '@tabler/icons-svelte/icons/chevron-down';
	import Headset from '@tabler/icons-svelte/icons/headset';
	import Chrome from '@tabler/icons-svelte/icons/brand-chrome';
	import Instagram from '@tabler/icons-svelte/icons/brand-instagram';
	import Facebook from '@tabler/icons-svelte/icons/brand-facebook';
	import HoursList from './hours-list.svelte';
	import { getBusinessHoursStatus } from '../utils/business-hours-status';
	import ContactUsDialog from '../dialogs/contact-us-dialog.svelte';
	import LocationDialog from '../dialogs/location-dialog.svelte';
	import type { PublicBusiness } from '../types';
	import { logoOrDefault } from '$lib/brand/default-business-images';
	import Mail from '@tabler/icons-svelte/icons/mail';
	import Phone from '@tabler/icons-svelte/icons/phone';
	import MapPin from '@tabler/icons-svelte/icons/map-pin';
	import { safeExternalUrl } from '@pikslots/shared';

	let {
		business,
		onBook,
		canBook = true
	}: {
		business: PublicBusiness;
		onBook: () => void;
		/** False hides the Book now button, e.g. while online booking is switched off */
		canBook?: boolean;
	} = $props();

	let hoursExpanded = $state(true);
	let contactDialogOpen = $state(false);
	let LocationDialogOpen = $state(false);

	/** Links the business typed in, kept only when they are real http(s) links. */
	const links = $derived({
		website: safeExternalUrl(business.businessLinks.Website),
		instagram: safeExternalUrl(business.businessLinks.Instagram),
		facebook: safeExternalUrl(business.businessLinks.Facebook)
	});

	const status = $derived(
		getBusinessHoursStatus(business.businessHours, business.locationDetails.timeZone)
	);

	const hasContactDetails = $derived(() => {
		const { contactDetails } = business;

		const hasPrimaryPhone =
			!!contactDetails.primaryPhone.countryCode && !!contactDetails.primaryPhone.number;

		const hasAdditionalPhone = contactDetails.additionalPhones.some(
			(phone) => !!phone.countryCode && !!phone.number
		);

		return (
			!!contactDetails.primaryEmail ||
			hasPrimaryPhone ||
			contactDetails.additionalEmails.length > 0 ||
			hasAdditionalPhone
		);
	});

	// ________display only____________________________________
	const primaryPhoneLabel = $derived(
		business.contactDetails.primaryPhone.number
			? `${business.contactDetails.primaryPhone.countryCode} ${business.contactDetails.primaryPhone.number}`.trim()
			: ''
	);

	const locationLine = $derived(
		[
			business.locationDetails.address,
			business.locationDetails.city,
			business.locationDetails.state,
			business.locationDetails.zip,
			business.locationDetails.country
		]
			.filter(Boolean)
			.join(', ')
	);

	const hasLocationDetails = $derived(
		business.locationDetails.address ||
			business.locationDetails.city ||
			business.locationDetails.country
	);
</script>

<div class="flex flex-col rounded-2xl border bg-card p-6 text-card-foreground shadow-sm">
	<!-- Identity -->
	<div
		class="flex size-18 items-center justify-center overflow-hidden rounded-full border bg-muted"
	>
		<img
			src={logoOrDefault(business.brandDetail.brandLogoUrl)}
			alt={m.public_logo_alt({ name: business.name })}
			class="size-full object-cover"
		/>
	</div>

	<h2 class="mt-5 text-xl font-bold">{business.name}</h2>
	{#if business.about}
		<p class="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
			{business.about}
		</p>
	{/if}

	{#if canBook && business.bookingSetup.bookAppointmentSectionVisible}
		<Button
			class="mt-5 h-11 w-full rounded-(--brand-radius) bg-(--brand) text-sm font-semibold text-(--brand-foreground) hover:bg-(--brand) hover:opacity-90"
			onclick={onBook}>{m.public_book_now()}</Button
		>
	{/if}

	<!-- Contact & location -->
	{#if hasContactDetails() || hasLocationDetails}
		<div class="mt-6 flex flex-col gap-3 border-t pt-5 text-sm">
			{#if hasContactDetails()}
				{#if business.contactDetails.primaryEmail}
					<button
						type="button"
						class="flex cursor-pointer items-center gap-3 text-left hover:underline"
						onclick={() => (contactDialogOpen = true)}
					>
						<Mail size={16} class="shrink-0 text-muted-foreground" />
						<span class="truncate">{business.contactDetails.primaryEmail}</span>
					</button>
				{/if}
				{#if primaryPhoneLabel}
					<button
						type="button"
						class="flex cursor-pointer items-center gap-3 text-left hover:underline"
						onclick={() => (contactDialogOpen = true)}
					>
						<Phone size={16} class="shrink-0 text-muted-foreground" />
						<span>{primaryPhoneLabel}</span>
					</button>
				{/if}
				{#if !business.contactDetails.primaryEmail && !primaryPhoneLabel}
					<button
						type="button"
						class="flex cursor-pointer items-center gap-3 text-left hover:underline"
						onclick={() => (contactDialogOpen = true)}
					>
						<Headset size={16} class="shrink-0 text-muted-foreground" />
						<span>{m.public_contact_us()}</span>
					</button>
				{/if}
			{/if}
			{#if hasLocationDetails}
				<button
					type="button"
					class="flex cursor-pointer items-start gap-3 text-left hover:underline"
					onclick={() => (LocationDialogOpen = true)}
				>
					<MapPin size={16} class="mt-0.5 shrink-0 text-muted-foreground" />
					<span class="line-clamp-2">{locationLine}</span>
				</button>
			{/if}
		</div>
	{/if}

	<!-- Opening hours -->
	{#if business.bookingCustomization.showBusinessHours}
		<div class="mt-6 border-t pt-5">
			<button
				type="button"
				class="flex w-full cursor-pointer items-center justify-between gap-2 text-left"
				onclick={() => (hoursExpanded = !hoursExpanded)}
			>
				<span class="text-sm font-semibold">{m.public_opening_hours()}</span>
				<span class="flex shrink-0 items-center gap-2">
					<span
						class="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium {status.isOpenNow
							? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
							: 'bg-red-500/10 text-red-700 dark:text-red-400'}"
					>
						<span class="size-1.5 rounded-full {status.isOpenNow ? 'bg-emerald-500' : 'bg-red-500'}"
						></span>
						{status.isOpenNow ? m.public_status_open_now() : m.public_closed()}
					</span>
					<ChevronDown
						size={16}
						class="text-muted-foreground transition-transform {hoursExpanded ? 'rotate-180' : ''}"
					/>
				</span>
			</button>

			{#if hoursExpanded}
				<div class="mt-3">
					<HoursList
						businessHours={business.businessHours}
						timeZone={business.locationDetails.timeZone}
						todayNote={status.nextChange}
					/>
				</div>
			{/if}
		</div>
	{/if}

	<!-- Links -->
	<!-- eslint-disable svelte/no-navigation-without-resolve -- external links the business entered, checked by safeExternalUrl() -->
	{#if links.website || links.instagram || links.facebook}
		<div class="mt-6 flex flex-wrap items-center gap-2 border-t pt-5">
			{#if links.website}
				<a
					href={links.website}
					target="_blank"
					rel="noopener noreferrer"
					title={m.public_website()}
					class="flex size-9 items-center justify-center rounded-full border bg-muted text-foreground hover:bg-accent"
				>
					<Chrome size={18} />
				</a>
			{/if}
			{#if links.instagram}
				<a
					href={links.instagram}
					target="_blank"
					rel="noopener noreferrer"
					title="Instagram"
					class="flex size-9 items-center justify-center rounded-full border bg-muted text-foreground hover:bg-accent"
				>
					<Instagram size={18} />
				</a>
			{/if}
			{#if links.facebook}
				<a
					href={links.facebook}
					target="_blank"
					rel="noopener noreferrer"
					title="Facebook"
					class="flex size-9 items-center justify-center rounded-full border bg-muted text-foreground hover:bg-accent"
				>
					<Facebook size={18} />
				</a>
			{/if}
		</div>
	{/if}
	<!-- eslint-enable svelte/no-navigation-without-resolve -->
</div>

<ContactUsDialog bind:open={contactDialogOpen} {business} />
<LocationDialog bind:open={LocationDialogOpen} {business} />
