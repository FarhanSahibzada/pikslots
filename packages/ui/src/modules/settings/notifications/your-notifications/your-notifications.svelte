<script lang="ts">
	import { m } from '$lib/paraglide/messages';
	import { Button } from '$lib/components/ui/button/index.js';
	import { Checkbox } from '$lib/components/ui/checkbox/index.js';
	import * as Select from '$lib/components/ui/select/index.js';
	import { createMutation, createQuery, useQueryClient } from '@tanstack/svelte-query';
	import type { AxiosError } from 'axios';
	import type { BaseErrorResponse, SupportedSoundTypes } from '@pikslots/shared';
	import { playSound, setNotificationSoundPreferences } from '$lib/realtime/notification-sound';
	import { toast } from 'svelte-sonner';
	import { authStore } from '$stores/auth.svelte';
	import { getUserProfileQueryOptions } from '../../../api/user/get.user.profile.query';
	import { updateNotificationPreferences } from '../../../api/user/update.notification.preferences.mutation';
	import type {
		UpdateNotificationPreferencesInput,
		UpdateNotificationPreferencesResult,
		UserProfileModel
	} from '../../../api/user/models/user-model';

	type NotificationMode = 'all' | 'focus' | 'none';

	const queryClient = useQueryClient();
	const profileQuery = createQuery(() => getUserProfileQueryOptions());
	const preferences = $derived(profileQuery.data?.notificationPreferences);

	// Standard and Enhanced users only get notifications for their own bookings, so they
	// can't choose "All". The API treats a saved "all" as "focus" for them, so show that.
	const role = $derived(authStore.getPayloadData()?.role);
	const canChooseAll = $derived(role !== 'Standard' && role !== 'Enhanced');
	const savedMode = $derived<NotificationMode | undefined>(
		preferences && !canChooseAll && preferences.notificationMode === 'all'
			? 'focus'
			: preferences?.notificationMode
	);

	// ── Your notifications ─────────────────────────────────────────
	let notificationMode = $state<NotificationMode>('all');
	let soundEnabled = $state(true);
	let soundType = $state<SupportedSoundTypes>('chime');

	function resetToSaved() {
		if (!preferences || !savedMode) return;
		notificationMode = savedMode;
		soundEnabled = preferences.soundEnabled;
		soundType = preferences.soundType;
	}

	$effect(resetToSaved);

	const isDirty = $derived(
		!!preferences &&
			(notificationMode !== savedMode ||
				soundEnabled !== preferences.soundEnabled ||
				soundType !== preferences.soundType)
	);

	const updateMutation = createMutation<
		UpdateNotificationPreferencesResult,
		AxiosError<BaseErrorResponse>,
		UpdateNotificationPreferencesInput
	>(() => ({
		mutationFn: updateNotificationPreferences,
		onSuccess: (notificationPreferences) => {
			queryClient.setQueryData<UserProfileModel>(
				getUserProfileQueryOptions().queryKey,
				(profile) => (profile ? { ...profile, notificationPreferences } : profile)
			);
			setNotificationSoundPreferences(notificationPreferences);
			toast.success(m.notif_settings_yours_saved());
		},
		onError: (error) => {
			toast.error(error.response?.data?.message ?? m.common_save_failed());
		}
	}));

	function handleSave() {
		if (!preferences) return;
		updateMutation.mutate({ notificationMode, soundEnabled, soundType });
	}

	function handleCancel() {
		resetToSaved();
	}

	const notificationSounds: { value: SupportedSoundTypes; label: string }[] = [
		{ value: 'chime', label: m.notif_settings_sound_chime() },
		{ value: 'whistle', label: m.notif_settings_sound_whistle() }
	];
	const soundTypeLabel = $derived(
		notificationSounds.find((sound) => sound.value === soundType)?.label ?? ''
	);

	// ── Sound ──────────────────────────────────────────────────────
	// Appointment reminders are not wired to the API yet (reminders are out of scope).
	let appointmentReminders = $state(true);
	let reminderSound = $state('Chime');

	const sounds = ['Chime', 'Bell', 'Ping', 'None'];
</script>

<div class="flex flex-col">
	<!-- Page header -->
	<div class="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-4 sm:px-6">
		<h1 class="text-base font-semibold">{m.notifications_title()}</h1>
		<div class="flex items-center gap-2">
			<Button
				variant="outline"
				size="sm"
				onclick={handleCancel}
				disabled={!isDirty || updateMutation.isPending}
			>
				{m.common_cancel()}
			</Button>
			<Button size="sm" onclick={handleSave} disabled={!isDirty || updateMutation.isPending}>
				{updateMutation.isPending ? m.common_saving() : m.common_save()}
			</Button>
		</div>
	</div>

	<div class="flex w-full max-w-3xl flex-col gap-6 px-4 py-4 sm:px-6">
		<!-- Your notifications -->
		<div class="flex flex-col gap-3">
			<div class="flex flex-col gap-0.5">
				<h2 class="text-sm font-semibold">{m.notif_settings_yours_title()}</h2>
				<span class="text-xs text-muted-foreground">{m.notif_settings_yours_subtitle()}</span>
			</div>

			<div class="flex flex-col gap-3">
				{#if canChooseAll}
					<!-- All -->
					<label class="flex cursor-pointer items-start gap-3">
						<input
							type="radio"
							name="notificationMode"
							value="all"
							bind:group={notificationMode}
							class="mt-0.5 accent-primary"
						/>
						<div class="flex flex-col gap-0.5">
							<span class="text-xs font-medium">{m.common_all()}</span>
							<span class="text-xs text-muted-foreground">{m.notif_settings_all_hint()}</span>
						</div>
					</label>
				{/if}

				<!-- Focus mode -->
				<label class="flex cursor-pointer items-start gap-3">
					<input
						type="radio"
						name="notificationMode"
						value="focus"
						bind:group={notificationMode}
						class="mt-0.5 accent-primary"
					/>
					<div class="flex flex-col gap-0.5">
						<span class="text-xs font-medium">{m.notif_settings_focus()}</span>
						<span class="text-xs text-muted-foreground">{m.notif_settings_focus_hint()}</span>
					</div>
				</label>

				<!-- None -->
				<label class="flex cursor-pointer items-start gap-3">
					<input
						type="radio"
						name="notificationMode"
						value="none"
						bind:group={notificationMode}
						class="mt-0.5 accent-primary"
					/>
					<div class="flex flex-col gap-0.5">
						<span class="text-xs font-medium">{m.notif_settings_none()}</span>
						<span class="text-xs text-muted-foreground">{m.notif_settings_none_hint()}</span>
					</div>
				</label>
			</div>
		</div>

		<!-- Sound -->
		<div class="flex flex-col gap-3">
			<div class="flex flex-col gap-0.5">
				<h2 class="text-sm font-semibold">{m.notif_settings_sound()}</h2>
				<span class="text-xs text-muted-foreground">{m.notif_settings_sound_hint()}</span>
			</div>

			<div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
				<div class="flex items-start gap-3">
					<Checkbox bind:checked={soundEnabled} class="mt-0.5" />
					<div class="flex flex-col gap-0.5">
						<span class="text-xs font-medium">{m.notif_settings_sound_toggle()}</span>
						<span class="text-xs text-muted-foreground">{m.notif_settings_sound_toggle_hint()}</span
						>
					</div>
				</div>
				<Select.Root
					type="single"
					bind:value={() => soundType, (value) => (soundType = value as SupportedSoundTypes)}
					onValueChange={(value) => playSound(value as SupportedSoundTypes)}
					disabled={!soundEnabled}
				>
					<Select.Trigger class="w-32 shrink-0 text-xs">{soundTypeLabel}</Select.Trigger>
					<Select.Content>
						{#each notificationSounds as sound (sound.value)}
							<Select.Item value={sound.value}>{sound.label}</Select.Item>
						{/each}
					</Select.Content>
				</Select.Root>
			</div>

			<div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
				<div class="flex items-start gap-3">
					<Checkbox bind:checked={appointmentReminders} class="mt-0.5" />
					<div class="flex flex-col gap-0.5">
						<span class="text-xs font-medium">{m.notif_settings_appointment_reminders()}</span>
						<span class="text-xs text-muted-foreground"
							>{m.notif_settings_appointment_reminders_hint()}</span
						>
					</div>
				</div>
				<Select.Root type="single" bind:value={reminderSound} disabled={!appointmentReminders}>
					<Select.Trigger class="w-32 shrink-0 text-xs">{reminderSound}</Select.Trigger>
					<Select.Content>
						{#each sounds as s (s)}
							<Select.Item value={s}>{s}</Select.Item>
						{/each}
					</Select.Content>
				</Select.Root>
			</div>
		</div>
	</div>
</div>
