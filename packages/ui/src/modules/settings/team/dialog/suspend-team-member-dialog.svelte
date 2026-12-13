<script lang="ts">
	import { m } from '$lib/paraglide/messages';
	import * as Dialog from '$lib/components/ui/dialog/index.js';
	import { Button } from '$lib/components/ui/button/index.js';
	import { Label } from '$lib/components/ui/label/index.js';
	import { Textarea } from '$lib/components/ui/textarea/index.js';
	import { createMutation, useQueryClient } from '@tanstack/svelte-query';
	import { toast } from 'svelte-sonner';
	import type { UserSummary } from '@pikslots/shared';
	import { banUserMutationOptions } from '../../../api/user/ban.user.mutation';

	const MAX_REASON_LENGTH = 500;

	let {
		open = $bindable(false),
		user,
		businessId
	}: {
		open: boolean;
		user: UserSummary;
		businessId: string;
	} = $props();

	const queryClient = useQueryClient();

	let reason = $state('');

	const fullName = $derived(`${user.name.firstName} ${user.name.lastName}`);

	const banMutation = createMutation(() => ({
		...banUserMutationOptions(),
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: ['users-inside-business', businessId] });
			toast.success(m.team_suspended_named({ name: fullName }));
			open = false;
		},
		onError: (error) => {
			toast.error(error.response?.data?.message ?? m.team_suspend_failed());
		}
	}));

	$effect(() => {
		if (!open) reason = '';
	});

	function handleSuspend() {
		const trimmed = reason.trim();
		banMutation.mutate({ userId: user.id, ...(trimmed ? { reason: trimmed } : {}) });
	}
</script>

<Dialog.Root bind:open>
	<Dialog.Content
		class="max-w-sm"
		showCloseButton={false}
		interactOutsideBehavior={banMutation.isPending ? 'ignore' : 'close'}
		escapeKeydownBehavior={banMutation.isPending ? 'ignore' : 'close'}
	>
		<Dialog.Header>
			<Dialog.Title class="text-sm font-semibold"
				>{m.team_suspend_title({ name: fullName })}</Dialog.Title
			>
			<Dialog.Description class="text-xs text-muted-foreground">
				{m.team_suspend_description()}
			</Dialog.Description>
		</Dialog.Header>

		<div class="flex flex-col gap-1.5">
			<Label for="suspend-reason" class="text-xs">
				{m.team_reason()}
				<span class="font-normal text-muted-foreground">{m.common_optional()}</span>
			</Label>
			<Textarea
				id="suspend-reason"
				bind:value={reason}
				maxlength={MAX_REASON_LENGTH}
				placeholder={m.team_suspend_reason_placeholder()}
				class="min-h-20 text-xs"
				disabled={banMutation.isPending}
			/>
		</div>

		<Dialog.Footer class="flex justify-end gap-2">
			<Button
				variant="outline"
				size="sm"
				onclick={() => (open = false)}
				disabled={banMutation.isPending}
			>
				{m.common_cancel()}
			</Button>
			<Button
				variant="destructive"
				size="sm"
				onclick={handleSuspend}
				disabled={banMutation.isPending}
			>
				{banMutation.isPending ? m.team_suspending() : m.team_suspend()}
			</Button>
		</Dialog.Footer>
	</Dialog.Content>
</Dialog.Root>
