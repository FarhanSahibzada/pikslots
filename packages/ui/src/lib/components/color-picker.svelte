<script lang="ts">
	import * as Select from '$lib/components/ui/select/index.js';
	import { color } from '../../modules/core/store/utlis/color';

	let { value = $bindable(''), label }: { value: string; label: string } = $props();

	// Keep a colour that isn't in the palette (e.g. the class default) pickable.
	const options = $derived(value && !color.includes(value) ? [value, ...color] : color);
</script>

<Select.Root type="single" bind:value>
	<Select.Trigger aria-label={label}>
		<div class="h-5 min-w-5 rounded-full" style:background-color={value}></div>
	</Select.Trigger>
	<Select.Content>
		<div class="grid grid-cols-5 gap-1 p-1">
			{#each options as code (code)}
				<Select.Item
					value={code}
					aria-label={code}
					class="flex w-auto cursor-pointer items-center justify-center rounded-full border-2 border-transparent p-1 transition-all duration-500 ease-in-out hover:border-[#95c2a2]"
				>
					<div class="h-5 w-5 rounded-full shadow-xl" style:background-color={code}></div>
				</Select.Item>
			{/each}
		</div>
	</Select.Content>
</Select.Root>
