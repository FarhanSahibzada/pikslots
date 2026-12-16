<script lang="ts">
	import { m } from '$lib/paraglide/messages';
	import { hourLabel } from '../utils/booking-locale';
	import type { BusinessHours } from '@pikslots/shared';
	import { weekdayLabel, type WeekdayKey } from '$utils/working-hours';
	import { getTodayKey, getTimezoneLongName } from '../utils/business-hours-status';

	let {
		businessHours,
		timeZone,
		todayNote = null
	}: {
		businessHours: BusinessHours;
		timeZone: string;
		/** Shown under today's row, e.g. "Opens 9 AM Thu" */
		todayNote?: string | null;
	} = $props();

	const DISPLAY_ORDER: { key: WeekdayKey; label: string }[] = [
		{ key: 'sunday', label: weekdayLabel('sunday') },
		{ key: 'monday', label: weekdayLabel('monday') },
		{ key: 'tuesday', label: weekdayLabel('tuesday') },
		{ key: 'wednesday', label: weekdayLabel('wednesday') },
		{ key: 'thursday', label: weekdayLabel('thursday') },
		{ key: 'friday', label: weekdayLabel('friday') },
		{ key: 'saturday', label: weekdayLabel('saturday') }
	];

	const todayKey = $derived(getTodayKey(timeZone));
	const timezoneLabel = $derived(getTimezoneLongName(timeZone));
</script>

<div class="flex flex-col text-[13px]">
	{#each DISPLAY_ORDER as { key, label } (key)}
		{@const day = businessHours[key]}
		{@const isToday = key === todayKey}
		<div class="flex items-start justify-between border-t border-border/70 py-2 first:border-t-0">
			<span class="flex flex-col">
				<span class={isToday ? 'font-semibold text-foreground' : 'text-muted-foreground'}
					>{label}</span
				>
				{#if isToday && todayNote}
					<span class="text-[11px] text-muted-foreground">{todayNote}</span>
				{/if}
			</span>
			{#if day.enabled}
				<span class={isToday ? 'font-semibold text-foreground' : 'text-muted-foreground'}>
					{hourLabel(day.openTime)} - {hourLabel(day.closeTime)}
				</span>
			{:else}
				<span class="text-muted-foreground">{m.public_closed()}</span>
			{/if}
		</div>
	{/each}
	<div class="pt-3 text-center text-[11px] text-muted-foreground">
		{m.public_time_zone({ zone: timezoneLabel })}
	</div>
</div>
