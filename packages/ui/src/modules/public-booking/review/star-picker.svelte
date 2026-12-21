<script lang="ts">
	import { m } from '$lib/paraglide/messages';
	import Star from '@tabler/icons-svelte/icons/star';
	import StarFilled from '@tabler/icons-svelte/icons/star-filled';

	let { value = $bindable(), disabled = false }: { value: number; disabled?: boolean } = $props();

	let hovered = $state(0);
	const shown = $derived(hovered || value);
</script>

<!-- Native radios do the work; the stars only show the choice. -->
<fieldset class="flex gap-1" onmouseleave={() => (hovered = 0)}>
	<legend class="sr-only">{m.review_page_rating()}</legend>
	{#each [1, 2, 3, 4, 5] as star (star)}
		<label
			class="cursor-pointer rounded-md p-0.5 text-amber-500 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring"
			onmouseenter={() => (hovered = star)}
		>
			<input
				type="radio"
				name="rating"
				class="sr-only"
				value={star}
				{disabled}
				bind:group={value}
				aria-label={m.review_page_star({ count: star })}
			/>
			{#if star <= shown}
				<StarFilled size={36} aria-hidden="true" />
			{:else}
				<Star size={36} class="text-muted-foreground/50" aria-hidden="true" />
			{/if}
		</label>
	{/each}
</fieldset>
