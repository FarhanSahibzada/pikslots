<script lang="ts">
	import { m } from '$lib/paraglide/messages';
	import { intlLocale } from '$lib/i18n/locale';
	import * as Avatar from '$lib/components/ui/avatar/index.js';
	import { formatCost, formatDuration } from '../utils/format';
	import type { PublicBusiness, PublicClass, PublicClassSession } from '../types';

	let {
		cls,
		sessions,
		business,
		refreshing = false,
		onSelect
	}: {
		cls: PublicClass;
		sessions: PublicClassSession[];
		business: PublicBusiness;
		refreshing?: boolean;
		onSelect: (session: PublicClassSession) => void;
	} = $props();

	const timeZone = $derived(business.locationDetails.timeZone);
	const currency = $derived(business.locationDetails.currency);
	const showPrices = $derived(business.bookingCustomization.showServiceAndClassPrices);
	const showDuration = $derived(business.bookingCustomization.showServiceAndClassDuration);
	const hour12 = $derived(business.bookingCustomization.timeFormat === '12 hours');

	const dayFormat = $derived(
		new Intl.DateTimeFormat(intlLocale(), {
			weekday: 'long',
			month: 'long',
			day: 'numeric',
			timeZone
		})
	);
	const timeFormat = $derived(
		new Intl.DateTimeFormat(intlLocale(), { hour: 'numeric', minute: '2-digit', hour12, timeZone })
	);

	/** Sessions arrive sorted by start time; group them by their day in the business's time zone. */
	const days = $derived.by(() => {
		const byDay: { label: string; sessions: PublicClassSession[] }[] = [];
		for (const session of sessions) {
			const label = dayFormat.format(new Date(session.startTime));
			const last = byDay.at(-1);
			if (last?.label === label) last.sessions.push(session);
			else byDay.push({ label, sessions: [session] });
		}
		return byDay;
	});

	const providerName = (session: PublicClassSession) =>
		`${session.provider.firstName} ${session.provider.lastName}`.trim();
</script>

<div class="flex flex-col gap-4">
	<div class="flex flex-col gap-1">
		<h2 class="text-lg font-semibold">{cls.title}</h2>
		{#if cls.description}
			<p class="text-sm whitespace-pre-line text-muted-foreground">{cls.description}</p>
		{/if}
	</div>

	{#if sessions.length === 0}
		<div class="flex flex-col items-center justify-center gap-2 py-16 text-center">
			<p class="text-xl font-medium text-muted-foreground">{m.public_class_no_sessions()}</p>
			<p class="text-xs text-muted-foreground/80">{m.public_class_no_sessions_hint()}</p>
		</div>
	{:else}
		<div class="flex items-baseline justify-between gap-2">
			<h3 class="text-base font-semibold">{m.public_class_select_session()}</h3>
			<span class="text-xs font-medium text-muted-foreground">
				{m.public_times_shown_in({ zone: timeZone })}
			</span>
		</div>

		<div class="flex flex-col gap-5" class:opacity-40={refreshing}>
			{#each days as day (day.label)}
				<div class="flex flex-col gap-2">
					<span class="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
						{day.label}
					</span>
					{#each day.sessions as session (session.id)}
						{@const full = session.seatsLeft <= 0}
						<button
							type="button"
							disabled={full}
							onclick={() => onSelect(session)}
							class="group flex items-center gap-4 rounded-xl border bg-card p-4 text-left transition-colors enabled:cursor-pointer enabled:hover:bg-muted/40 disabled:opacity-60"
						>
							<div class="flex min-w-0 flex-1 flex-col gap-1">
								<span class="text-sm font-semibold tabular-nums">
									{timeFormat.format(new Date(session.startTime))} – {timeFormat.format(
										new Date(session.endTime)
									)}
								</span>
								<span class="flex items-center gap-1.5 text-xs text-muted-foreground">
									<Avatar.Root class="size-5">
										{#if session.provider.avatarUrl}
											<Avatar.Image src={session.provider.avatarUrl} alt={providerName(session)} />
										{/if}
										<Avatar.Fallback class="text-[9px]">
											{session.provider.firstName[0]?.toUpperCase() ?? ''}
										</Avatar.Fallback>
									</Avatar.Root>
									<span class="truncate">{providerName(session)}</span>
									{#if showDuration}
										<span>·&nbsp;{formatDuration(session.durationInMins)}</span>
									{/if}
									{#if showPrices}
										<span>·&nbsp;{formatCost(session.cost / 100, currency)}</span>
									{/if}
								</span>
							</div>
							{#if full}
								<span
									class="shrink-0 rounded-full bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground"
								>
									{m.public_class_full()}
								</span>
							{:else}
								<span class="shrink-0 text-xs font-medium text-muted-foreground">
									{m.public_class_seats_left({ count: session.seatsLeft })}
								</span>
								<span
									class="shrink-0 rounded-(--brand-radius) bg-(--brand) px-5 py-2 text-xs font-semibold text-(--brand-foreground) transition-opacity group-hover:opacity-90"
								>
									{m.public_book()}
								</span>
							{/if}
						</button>
					{/each}
				</div>
			{/each}
		</div>
	{/if}
</div>
