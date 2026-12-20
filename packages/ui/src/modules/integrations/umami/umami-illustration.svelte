<!--
	A picture of what the business will see in Umami: its booking page's numbers and the
	booking events this integration sends. Sample figures, drawn here so it stays sharp and
	follows the theme. Purely decorative, so it is hidden from screen readers.
-->
<script lang="ts">
	import { m } from '$lib/paraglide/messages';
	import UmamiLogo from './umami-logo.svelte';

	let { siteName }: { siteName: string } = $props();

	const stats = $derived([
		{ label: m.integrations_umami_demo_visitors(), value: '1,284' },
		{ label: m.integrations_umami_demo_visits(), value: '1,532' },
		{ label: m.integrations_umami_demo_views(), value: '4,210' },
		{ label: m.integrations_umami_demo_bounce(), value: '38%' }
	]);

	const events = [
		{ name: 'booking_start', count: 412, share: 100 },
		{ name: 'service_selected', count: 356, share: 86 },
		{ name: 'time_selected', count: 241, share: 58 },
		{ name: 'booking_completed', count: 128, share: 31 }
	];

	// Visitors over the last two weeks, as points on a 300×80 canvas.
	const points = [62, 58, 60, 50, 54, 44, 47, 38, 42, 30, 34, 24, 27, 16];
	const step = 300 / (points.length - 1);
	const line = points
		.map((y, i) => `${i === 0 ? 'M' : 'L'}${(i * step).toFixed(1)} ${y}`)
		.join(' ');
	const area = `${line} L300 80 L0 80 Z`;
</script>

<div
	aria-hidden="true"
	class="relative overflow-hidden bg-gradient-to-br from-sky-100 via-indigo-100 to-violet-200 px-6 pt-8 dark:from-sky-950/40 dark:via-indigo-950/40 dark:to-violet-950/50"
>
	<div
		class="mx-auto max-w-xl overflow-hidden border border-b-0 border-black/5 bg-background shadow-xl shadow-indigo-900/10 dark:border-white/10"
	>
		<!-- App bar -->
		<div class="flex items-center gap-2 border-b px-4 py-2.5">
			<UmamiLogo class="size-4 text-foreground" />
			<span class="text-[11px] font-semibold tracking-tight">umami</span>
			<span class="mx-1 h-3 w-px bg-border"></span>
			<span class="truncate text-[11px] text-muted-foreground">{siteName}</span>
			<span class="ml-auto flex items-center gap-1 text-[10px] text-muted-foreground">
				<span class="size-1.5 rounded-full bg-emerald-500"></span>
				{m.integrations_umami_demo_live()}
			</span>
		</div>

		<div class="flex flex-col gap-3 p-4">
			<!-- Stats -->
			<div class="grid grid-cols-4 gap-2">
				{#each stats as stat (stat.label)}
					<div class=" border px-2.5 py-2">
						<div class="truncate text-[9px] text-muted-foreground">{stat.label}</div>
						<div class="text-sm font-semibold tabular-nums">{stat.value}</div>
					</div>
				{/each}
			</div>

			<!-- Visitors chart -->
			<div class=" border px-3 pt-2 pb-1">
				<svg viewBox="0 0 300 80" preserveAspectRatio="none" class="h-16 w-full">
					<defs>
						<linearGradient id="umami-illustration-fill" x1="0" x2="0" y1="0" y2="1">
							<stop offset="0%" stop-color="#3b82f6" stop-opacity="0.35" />
							<stop offset="100%" stop-color="#3b82f6" stop-opacity="0" />
						</linearGradient>
					</defs>
					<path d={area} fill="url(#umami-illustration-fill)" />
					<path
						d={line}
						fill="none"
						stroke="#3b82f6"
						stroke-width="2"
						vector-effect="non-scaling-stroke"
					/>
				</svg>
			</div>

			<!-- Booking events -->
			<div class=" border">
				<div
					class="flex justify-between border-b px-3 py-1.5 text-[9px] font-medium text-muted-foreground uppercase"
				>
					<span>{m.integrations_umami_demo_events()}</span>
					<span>{m.integrations_umami_demo_count()}</span>
				</div>
				{#each events as event (event.name)}
					<div class="relative flex justify-between px-3 py-1.5 text-[10px]">
						<span
							class="absolute inset-y-0.5 left-0.5 bg-blue-500/10"
							style="width: calc({event.share}% - 4px)"
						></span>
						<span class="relative font-mono">{event.name}</span>
						<span class="relative tabular-nums">{event.count}</span>
					</div>
				{/each}
			</div>
		</div>
	</div>
</div>
