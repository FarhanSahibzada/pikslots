<script lang="ts">
	import { m } from '$lib/paraglide/messages';
	import * as Dialog from '$lib/components/ui/dialog/index.js';
	import ContactDetailsList from '../sections/contact-details-list.svelte';
	import type { PublicBusiness } from '../types';

	let {
		open = $bindable(),
		business
	}: {
		open: boolean;
		business: PublicBusiness;
	} = $props();
</script>

<Dialog.Root bind:open>
	<Dialog.Content>
		<Dialog.Header>
			<Dialog.Title>{m.public_contact_title()}</Dialog.Title>
		</Dialog.Header>

		<ContactDetailsList {business} />
	</Dialog.Content>
</Dialog.Root>
