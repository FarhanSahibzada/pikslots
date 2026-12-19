<script lang="ts">
	import { m } from '$lib/paraglide/messages';
	import { useSortable } from '@dnd-kit-svelte/svelte/sortable';
	import { Input } from '$lib/components/ui/input/index.js';
	import { Button } from '$lib/components/ui/button/index.js';
	import GripVertical from '@tabler/icons-svelte/icons/grip-vertical';
	import X from '@tabler/icons-svelte/icons/x';

	let {
		id,
		index,
		group,
		value,
		onchange,
		onremove
	}: {
		id: string;
		index: number;
		/** The field this option belongs to. */
		group: string;
		value: string;
		onchange: (value: string) => void;
		onremove: () => void;
	} = $props();

	const { ref, handleRef, isDragging } = useSortable({
		id: () => id,
		index: () => index,
		group: () => group
	});
</script>

<div
	{@attach ref}
	class="flex items-center gap-2 rounded-md bg-background {isDragging.current
		? 'opacity-60 shadow-sm'
		: ''}"
>
	<button
		{@attach handleRef}
		type="button"
		class="cursor-grab touch-none text-muted-foreground active:cursor-grabbing"
		aria-label={m.prefs_drag_option()}
	>
		<GripVertical size={14} />
	</button>
	<Input
		type="text"
		{value}
		oninput={(e) => onchange(e.currentTarget.value)}
		placeholder={m.prefs_field_option_placeholder()}
		class="h-8 w-56 text-xs"
	/>
	<Button
		variant="ghost"
		size="icon"
		class="h-7 w-7 text-muted-foreground hover:text-destructive"
		onclick={onremove}
		aria-label={m.prefs_remove_option()}
	>
		<X size={14} />
	</Button>
</div>
