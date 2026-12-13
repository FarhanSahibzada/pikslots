<script lang="ts">
	import { m } from '$lib/paraglide/messages';
	import ServiceRow from '../../service-row.svelte';
	import type { PublicService, PublicServiceGroup } from '../../types';

	let {
		serviceGroups,
		currency,
		showPrices,
		showDuration,
		label,
		onSelect,
		unavailable = false,
		memberHasNoServices = false,
		memberName = ''
	}: {
		serviceGroups: PublicServiceGroup[];
		currency: string;
		showPrices: boolean;
		showDuration: boolean;
		label: string;
		onSelect: (service: PublicService) => void;
		unavailable?: boolean;
		memberHasNoServices?: boolean;
		memberName?: string;
	} = $props();
</script>

<div class="flex flex-col gap-4">
	<h2 class="text-lg font-semibold">
		{label ? m.public_select_custom({ label }) : m.public_select_service()}
	</h2>

	{#if unavailable}
		<div class="rounded-xl border border-red-500/50 bg-red-500/10 px-4 py-3 text-sm text-red-500">
			{m.public_unavailable()}
		</div>
	{:else if memberHasNoServices}
		<div class="flex flex-col items-center justify-center gap-3 py-16 text-center">
			<h2 class="text-lg font-semibold">{m.public_no_service_title()}</h2>
			<p class="text-sm text-muted-foreground">
				{m.public_member_no_services({ name: memberName ?? '' })}
			</p>
			<p class="text-xs text-muted-foreground/80">
				{m.public_choose_other_member()}
			</p>
		</div>
	{:else}
		<div class="flex flex-col gap-6">
			{#each serviceGroups as group (group.id)}
				<div class="flex flex-col gap-2">
					<span class="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
						{group.name}
					</span>
					{#each group.services as service (service.id)}
						<ServiceRow
							{service}
							{currency}
							{showPrices}
							{showDuration}
							onclick={() => onSelect(service)}
						/>
					{/each}
				</div>
			{/each}
		</div>
	{/if}
</div>
