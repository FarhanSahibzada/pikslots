<script lang="ts">
	import { m } from '$lib/paraglide/messages';
	import Mail from '@tabler/icons-svelte/icons/mail';
	import Phone from '@tabler/icons-svelte/icons/phone';
	import InfoCircle from '@tabler/icons-svelte/icons/info-circle';
	import type { PublicBusiness } from '../types';

	/** Every email and phone number the business has published, or an empty state. */
	let { business }: { business: PublicBusiness } = $props();

	const contact = $derived(business.contactDetails);
	const primaryPhone = $derived(
		contact.primaryPhone.countryCode && contact.primaryPhone.number ? contact.primaryPhone : null
	);
	const additionalPhones = $derived(
		contact.additionalPhones.filter((phone) => !!phone.countryCode && !!phone.number)
	);
	const additionalEmails = $derived(contact.additionalEmails.filter(Boolean));
	const hasContactDetails = $derived(
		!!contact.primaryEmail ||
			!!primaryPhone ||
			additionalEmails.length > 0 ||
			additionalPhones.length > 0
	);
</script>

{#if hasContactDetails}
	<div class="flex flex-col gap-4">
		{#if contact.primaryEmail}
			<div class="flex items-center gap-3">
				<Mail size={18} class="shrink-0 text-muted-foreground" />
				<a href="mailto:{contact.primaryEmail}" class="text-sm break-all hover:underline">
					{contact.primaryEmail}
				</a>
			</div>
		{/if}

		{#if primaryPhone}
			<div class="flex items-center gap-3">
				<Phone size={18} class="shrink-0 text-muted-foreground" />
				<a
					href="tel:{primaryPhone.countryCode}{primaryPhone.number}"
					class="text-sm hover:underline"
				>
					{primaryPhone.countryCode}
					{primaryPhone.number}
				</a>
			</div>
		{/if}

		{#each additionalEmails as email (email)}
			<div class="flex items-center gap-3">
				<Mail size={18} class="shrink-0 text-muted-foreground" />
				<a href="mailto:{email}" class="text-sm break-all hover:underline">{email}</a>
			</div>
		{/each}

		{#each additionalPhones as phone (phone)}
			<div class="flex items-center gap-3">
				<Phone size={18} class="shrink-0 text-muted-foreground" />
				<a href="tel:{phone.countryCode}{phone.number}" class="text-sm hover:underline">
					{phone.countryCode}
					{phone.number}
				</a>
			</div>
		{/each}
	</div>
{:else}
	<div class="flex flex-col items-center justify-center gap-3 py-8 text-muted-foreground">
		<InfoCircle size={40} class="text-muted-foreground/50" />
		<p class="text-sm">{m.public_no_contact()}</p>
	</div>
{/if}
