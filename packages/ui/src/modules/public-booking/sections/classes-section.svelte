<script lang="ts">
	import { m } from '$lib/paraglide/messages';
	import ClassRow from '../class-row.svelte';
	import type { PublicClass, PublicClassGroup } from '../types';

	let {
		groups,
		classes,
		currency,
		showPrices,
		showDuration,
		label,
		onSelectClass
	}: {
		groups: PublicClassGroup[];
		/** Classes that are in no group. */
		classes: PublicClass[];
		currency: string;
		showPrices: boolean;
		showDuration: boolean;
		label: string;
		onSelectClass: (cls: PublicClass) => void;
	} = $props();

	// Ungrouped classes go under "Other" when there are groups, and stand alone otherwise.
	const sections = $derived(
		classes.length > 0
			? [
					...groups,
					{ id: 'ungrouped', name: groups.length > 0 ? m.public_other_group() : '', classes }
				]
			: groups
	);
</script>

<div class="flex flex-col gap-1">
	<h2 class="text-lg font-bold">{label || m.public_classes()}</h2>

	<div class="flex flex-col gap-4">
		{#each sections as group (group.id)}
			<div class="flex flex-col gap-2">
				{#if group.name}
					<span class="pt-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
						{group.name}
					</span>
				{/if}
				<div class="flex flex-col gap-3 pt-1 pb-2">
					{#each group.classes as cls (cls.id)}
						<ClassRow
							{cls}
							{currency}
							{showPrices}
							{showDuration}
							onclick={() => onSelectClass(cls)}
						/>
					{/each}
				</div>
			</div>
		{/each}
	</div>
</div>
