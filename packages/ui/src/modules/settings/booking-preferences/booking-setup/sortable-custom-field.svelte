<script lang="ts">
	import { m } from '$lib/paraglide/messages';
	import type { Snippet } from 'svelte';
	import { useSortable } from '@dnd-kit-svelte/svelte/sortable';
	import GripVertical from '@tabler/icons-svelte/icons/grip-vertical';

	let {
		id,
		index,
		children
	}: {
		id: string;
		index: number;
		/** The field's row and, for a select, its options list. Dragging moves both together. */
		children: Snippet;
	} = $props();

	const { ref, handleRef, isDragging } = useSortable({
		id: () => id,
		index: () => index,
		group: () => 'custom-fields'
	});
</script>

<div
	{@attach ref}
	class="flex items-start gap-2 rounded-md bg-background {isDragging.current
		? 'opacity-60 shadow-sm'
		: ''}"
>
	<button
		{@attach handleRef}
		type="button"
		class="mt-1.5 cursor-grab touch-none text-muted-foreground active:cursor-grabbing"
		aria-label={m.prefs_drag_field()}
	>
		<GripVertical size={14} />
	</button>
	<div class="flex min-w-0 flex-1 flex-col gap-3">
		{@render children()}
	</div>
</div>
