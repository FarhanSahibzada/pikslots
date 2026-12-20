<script lang="ts">
	import { m } from '$lib/paraglide/messages';
	import { businessStore } from '../core/store/business.svelte';
	import IntegrationCard from './integration-card.svelte';
	import UmamiLogo from './umami/umami-logo.svelte';
	import UmamiIntegrationDialog from './umami/umami-integration-dialog.svelte';

	const business = $derived(businessStore.selectedBusiness);
	const umamiConnected = $derived(!!business?.analytics?.umami?.websiteId);

	let umamiOpen = $state(false);
</script>

<div class="flex flex-col">
	<!-- Page header -->
	<div class="flex flex-col gap-1 border-b px-4 py-4 sm:px-6">
		<h1 class="text-base font-semibold">{m.nav_integrations()}</h1>
		<p class="text-xs text-muted-foreground">{m.integrations_subtitle()}</p>
	</div>

	<div class="flex w-full max-w-5xl flex-col gap-8 px-4 py-6 sm:px-6">
		<section class="flex flex-col gap-3">
			<h2 class="text-sm font-semibold">{m.integrations_analytics_title()}</h2>
			<div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
				<IntegrationCard
					name="Umami"
					description={m.integrations_umami_card_description()}
					connected={umamiConnected}
					onclick={() => (umamiOpen = true)}
				>
					{#snippet logo()}
						<UmamiLogo class="size-6 text-foreground" />
					{/snippet}
				</IntegrationCard>
			</div>
		</section>
	</div>
</div>

<UmamiIntegrationDialog bind:open={umamiOpen} />
