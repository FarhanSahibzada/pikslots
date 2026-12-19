<script lang="ts">
	import { m } from '$lib/paraglide/messages';
	import { DragDropProvider, type DragDropEvents } from '@dnd-kit-svelte/svelte';
	import { isSortable } from '@dnd-kit-svelte/svelte/sortable';
	import { Button } from '$lib/components/ui/button/index.js';
	import Plus from '@tabler/icons-svelte/icons/plus';
	import SortableOptionRow from './sortable-option-row.svelte';

	let {
		options = $bindable(),
		group
	}: {
		/** The select field's options, in display order. */
		options: string[];
		/** Unique per field. Each field has its own provider, so options stay in their own list. */
		group: string;
	} = $props();

	type Row = { id: string; value: string };

	let nextId = 0;
	const toRows = (values: string[]): Row[] =>
		values.map((value) => ({ id: `option-${nextId++}`, value }));

	// Rows carry a stable id for dragging, since two options can share a value while being typed.
	let rows = $state<Row[]>(toRows(options));

	// Rebuild the rows when the options change from outside, e.g. after the page reloads the business.
	$effect(() => {
		const current = rows.map((r) => r.value);
		if (current.length !== options.length || current.some((v, i) => v !== options[i])) {
			rows = toRows(options);
		}
	});

	function setValue(id: string, value: string) {
		rows = rows.map((r) => (r.id === id ? { ...r, value } : r));
		commit();
	}

	function commit() {
		options = rows.map((r) => r.value);
	}

	function addOption() {
		rows = [...rows, ...toRows([''])];
		commit();
	}

	function removeOption(id: string) {
		rows = rows.filter((r) => r.id !== id);
		commit();
	}

	const onDragEnd: DragDropEvents['dragend'] = (event) => {
		if (event.canceled) return;
		const { source } = event.operation;
		if (!isSortable(source)) return;
		const from = source.sortable.initialIndex;
		const to = source.sortable.index;
		if (from === to) return;
		const next = [...rows];
		const [moved] = next.splice(from, 1);
		next.splice(to, 0, moved);
		rows = next;
		commit();
	};
</script>

<div class="ml-12 flex flex-col gap-2 border-l pl-4">
	<span class="text-xs text-muted-foreground">{m.prefs_field_options()}</span>
	<DragDropProvider {onDragEnd}>
		<div class="flex flex-col gap-2">
			{#each rows as row, i (row.id)}
				<SortableOptionRow
					id={row.id}
					index={i}
					{group}
					value={row.value}
					onchange={(value) => setValue(row.id, value)}
					onremove={() => removeOption(row.id)}
				/>
			{/each}
		</div>
	</DragDropProvider>
	<Button variant="ghost" class="h-7 w-fit gap-1.5 px-0 text-xs font-medium" onclick={addOption}>
		<Plus size={14} />
		{m.prefs_add_option()}
	</Button>
</div>
