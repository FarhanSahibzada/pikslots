<script lang="ts">
	import { m } from '$lib/paraglide/messages';
	import CalendarOff from '@tabler/icons-svelte/icons/calendar-off';
	import ContactDetailsList from './contact-details-list.svelte';
	import type { PublicBusiness } from '../types';

	/** Shown in place of the booking sections when the business has switched online booking off. */
	let { business }: { business: PublicBusiness } = $props();
</script>

<section
	id="section-online-booking-unavailable"
	class="flex flex-col gap-6 rounded-2xl border bg-card p-6 text-card-foreground shadow-sm"
>
	<div class="flex flex-col items-center gap-4 text-center">
		<div
			class="flex size-16 items-center justify-center rounded-full bg-muted text-muted-foreground"
		>
			<CalendarOff size={32} />
		</div>
		<div class="flex flex-col gap-1">
			<h2 class="text-xl font-semibold">
				{m.public_online_booking_off_title({ name: business.name })}
			</h2>
			<p class="text-sm text-muted-foreground">{m.public_online_booking_off_body()}</p>
		</div>
	</div>

	<div class="border-t pt-5">
		<p class="mb-4 text-sm font-semibold">{m.public_contact_title()}</p>
		<ContactDetailsList {business} />
	</div>
</section>
