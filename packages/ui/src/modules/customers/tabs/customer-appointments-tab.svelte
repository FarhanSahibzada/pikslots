<script lang="ts">
	import { createQuery } from '@tanstack/svelte-query';
	import { formatIsoInTimezone } from '@pikslots/datetime';
	import type { BookingItemResponse } from '@pikslots/shared';
	import * as Avatar from '$lib/components/ui/avatar/index.js';
	import { businessStore } from '$stores/business.svelte';
	import { getBookingsByBusinessForCustomerQueryOptions } from '../../api/booking/get.bookings.by.business.for.customer.query';
	import { getUsersInsideBusinessQueryOptions } from '../../api/user/get.users.inside.business.query';
	import { LABEL_COLORS } from '../../bookings/components/labels';
	import type { FullCustomerModel } from '../../api/customer/models/customer-model';
	import ViewBookingDialog, { type BookingEvent } from '../../bookings/dialogs/view.booking.svelte';

	let { customer }: { customer: FullCustomerModel } = $props();

	type DayGroup = { key: string; iso: string; isToday: boolean; bookings: BookingItemResponse[] };

	const businessId = $derived(businessStore.selectedBusiness?.id ?? '');
	const timezone = $derived(
		businessStore.selectedBusiness?.locationDetails.timeZone ||
			Intl.DateTimeFormat().resolvedOptions().timeZone
	);

	const bookingsQuery = createQuery(() =>
		getBookingsByBusinessForCustomerQueryOptions(businessId, customer.id)
	);
	const usersQuery = createQuery(() => getUsersInsideBusinessQueryOptions(businessId));

	const users = $derived(usersQuery.data ?? []);
	const bookings = $derived(bookingsQuery.data ?? []);

	// Snapshot "now" once; the tab is not expected to tick live.
	const nowIso = new Date().toISOString();
	const todayKey = $derived(dayKey(nowIso));
	const currentYear = $derived(formatIsoInTimezone(nowIso, timezone, 'yyyy'));

	// Bookings grouped by calendar day (business timezone), oldest first,
	// with a "today" row always present so the list has a visible anchor.
	const dayGroups = $derived.by<DayGroup[]>(() => {
		const sorted = [...bookings].sort(
			(a, b) => new Date(a.bookingStartTime).getTime() - new Date(b.bookingStartTime).getTime()
		);
		const groups = new Map<string, DayGroup>();
		for (const booking of sorted) {
			const key = dayKey(booking.bookingStartTime);
			const group = groups.get(key);
			if (group) group.bookings.push(booking);
			else
				groups.set(key, {
					key,
					iso: booking.bookingStartTime,
					isToday: key === todayKey,
					bookings: [booking]
				});
		}
		if (!groups.has(todayKey)) {
			groups.set(todayKey, { key: todayKey, iso: nowIso, isToday: true, bookings: [] });
		}
		return [...groups.values()].sort((a, b) => a.key.localeCompare(b.key));
	});

	// ── View / edit / delete dialog (same one the calendar opens) ───────────────
	let dialogOpen = $state(false);
	let selectedBooking = $state<BookingEvent | null>(null);

	const getUserRole = (userId: string) => users.find((u) => u.id === userId)?.role ?? '';

	function openBooking(booking: BookingItemResponse) {
		const start = new Date(booking.bookingStartTime);
		const end = new Date(booking.bookingEndTime);
		selectedBooking = {
			id: booking.id,
			title: booking.serviceSnapshot.title,
			start,
			end,
			durationMins: (end.getTime() - start.getTime()) / (1000 * 60),
			host: teamMember(booking.userId).name,
			guests: [{ name: `${customer.firstName} ${customer.lastName}` }],
			bookingId: booking.bookingId,
			source: 'Booked from Web App',
			color: booking.serviceSnapshot.colorCode || '#0d9488',
			label: booking.label ?? undefined,
			notes: booking.notes ?? undefined,
			serviceId: booking.serviceId,
			customerId: booking.customerId,
			userId: booking.userId ?? '',
			bookingDate: booking.bookingDate,
			serviceSnapshot: booking.serviceSnapshot
		};
		dialogOpen = true;
	}

	function dayKey(iso: string): string {
		return formatIsoInTimezone(iso, timezone, 'yyyy-MM-dd');
	}

	function format(iso: string, fmt: string): string {
		return formatIsoInTimezone(iso, timezone, fmt);
	}

	function teamMember(userId: string | null): { name: string; initial: string } {
		if (!userId) return { name: 'Unassigned', initial: '?' };
		const user = users.find((u) => u.id === userId);
		if (!user) return { name: 'Unknown', initial: '?' };
		return {
			name: `${user.name.firstName} ${user.name.lastName}`,
			initial: user.name.firstName.charAt(0).toUpperCase()
		};
	}
</script>

{#snippet dateCell(group: DayGroup)}
	<div class="flex w-28 shrink-0 items-center gap-2 text-sm">
		<span
			class="inline-flex size-6 items-center justify-center text-sm {group.isToday
				? 'rounded-md bg-foreground font-medium text-background'
				: ''}"
		>
			{format(group.iso, 'd')}
		</span>
		<span>
			{format(group.iso, 'MMM, EEE')}
			{#if format(group.iso, 'yyyy') !== currentYear}
				<span class="text-xs text-muted-foreground">{format(group.iso, 'yyyy')}</span>
			{/if}
		</span>
	</div>
{/snippet}

{#snippet appointmentRow(group: DayGroup, booking: BookingItemResponse, showDate: boolean)}
	{@const cancelled = booking.label === 'Cancelled'}
	{@const member = teamMember(booking.userId)}
	<button
		type="button"
		onclick={() => openBooking(booking)}
		class="flex w-full cursor-pointer items-center gap-4 border-b px-1 py-4 text-left transition-colors last:border-b-0 hover:bg-muted/50"
	>
		{#if showDate}
			{@render dateCell(group)}
		{:else}
			<div class="w-28 shrink-0"></div>
		{/if}

		<div
			class="w-36 shrink-0 text-right text-sm text-muted-foreground tabular-nums"
			class:line-through={cancelled}
		>
			{format(booking.bookingStartTime, 'h:mm a')} – {format(booking.bookingEndTime, 'h:mm a')}
		</div>

		<div class="flex min-w-0 flex-1 items-center gap-3 pl-6">
			<span
				class="size-3.5 shrink-0 rounded-full"
				style="background-color: {booking.serviceSnapshot.colorCode || 'var(--muted-foreground)'}"
			></span>
			<p class="truncate text-sm" class:line-through={cancelled} class:opacity-60={cancelled}>
				<span class="font-medium">{customer.firstName} {customer.lastName}</span>
				<span class="text-muted-foreground">{booking.serviceSnapshot.title}</span>
			</p>
			{#if booking.label}
				<span
					class="inline-flex shrink-0 items-center gap-1 border px-1.5 py-0.5 text-[11px] font-medium"
					style="border-color: {LABEL_COLORS[booking.label] ?? 'var(--border)'}"
				>
					<span
						class="size-1.5 rounded-full"
						style="background-color: {LABEL_COLORS[booking.label] ?? 'var(--primary)'}"
					></span>
					{booking.label}
				</span>
			{/if}
		</div>

		<div class="flex w-44 shrink-0 items-center gap-2">
			<Avatar.Root size="sm">
				<Avatar.Fallback>{member.initial}</Avatar.Fallback>
			</Avatar.Root>
			<span class="truncate text-sm">{member.name}</span>
		</div>
	</button>
{/snippet}

<ViewBookingDialog
	bind:open={dialogOpen}
	booking={selectedBooking}
	selectedUserRole={selectedBooking ? getUserRole(selectedBooking.userId) : ''}
	selectedUserId={selectedBooking?.userId ?? ''}
/>

{#if bookingsQuery.isPending}
	<p class="text-sm text-muted-foreground">Loading appointments…</p>
{:else if bookingsQuery.isError}
	<p class="text-sm text-destructive">Could not load appointments.</p>
{:else}
	<div class="overflow-x-auto">
		<div class="min-w-180">
			{#each dayGroups as group (group.key)}
				{#if group.bookings.length === 0}
					<div class="flex items-center gap-4 border-b px-1 py-4 last:border-b-0">
						{@render dateCell(group)}
						<p class="pl-2 text-sm text-muted-foreground">
							{bookings.length === 0 ? 'No appointments yet' : 'No appointments today'}
						</p>
					</div>
				{:else}
					{#each group.bookings as booking, i (booking.id)}
						{@render appointmentRow(group, booking, i === 0)}
					{/each}
				{/if}
			{/each}
		</div>
	</div>
{/if}
