<script lang="ts">
	import Star from '@tabler/icons-svelte/icons/star';
	import StarFilled from '@tabler/icons-svelte/icons/star-filled';
	import { cn } from '$lib/utils.js';

	let {
		rating,
		size = 14,
		label,
		class: className
	}: {
		/** 1 to 5; fractions are rounded to the nearest whole star. */
		rating: number;
		size?: number;
		/** Read by screen readers instead of the stars. */
		label: string;
		class?: string;
	} = $props();

	const filled = $derived(Math.round(rating));
</script>

<span
	class={cn('inline-flex items-center gap-0.5 text-amber-500', className)}
	role="img"
	aria-label={label}
>
	{#each [1, 2, 3, 4, 5] as star (star)}
		{#if star <= filled}
			<StarFilled {size} aria-hidden="true" />
		{:else}
			<Star {size} class="text-muted-foreground/40" aria-hidden="true" />
		{/if}
	{/each}
</span>
