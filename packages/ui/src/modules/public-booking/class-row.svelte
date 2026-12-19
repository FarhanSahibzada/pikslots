<script lang="ts">
	import { m } from '$lib/paraglide/messages';
	import UsersGroup from '@tabler/icons-svelte/icons/users-group';
	import { formatDuration, formatCost } from './utils/format';
	import type { PublicClass } from './types';

	let {
		cls,
		currency,
		showPrices,
		showDuration,
		onclick
	}: {
		cls: PublicClass;
		currency: string;
		showPrices: boolean;
		showDuration: boolean;
		onclick: () => void;
	} = $props();

	const image = $derived(cls.images[0]);
</script>

<button
	type="button"
	{onclick}
	class="group flex cursor-pointer items-center gap-4 rounded-xl border bg-card p-4 text-left transition-colors hover:bg-muted/40"
>
	<div
		class="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted"
		style={image ? '' : `background-color: ${cls.colorCode}20`}
	>
		{#if image}
			<img src={image} alt={cls.title} class="size-full object-cover" />
		{:else}
			<UsersGroup size={18} style="color: {cls.colorCode}" />
		{/if}
	</div>
	<div class="flex min-w-0 flex-col gap-0.5">
		<span class="truncate text-sm font-semibold">{cls.title}</span>
		<span class="text-xs text-muted-foreground">
			{#if showDuration}{formatDuration(cls.durationInMins)}&nbsp;·&nbsp;{/if}
			{m.public_class_seats({ count: cls.seats })}
			{#if showPrices}&nbsp;·&nbsp;{formatCost(cls.cost / 100, currency)}{/if}
		</span>
	</div>
	<span
		class="ml-auto shrink-0 rounded-(--brand-radius) bg-(--brand) px-5 py-2 text-xs font-semibold text-(--brand-foreground) transition-opacity group-hover:opacity-90"
	>
		{m.public_book()}
	</span>
</button>
