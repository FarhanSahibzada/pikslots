<script lang="ts">
	import { m } from '$lib/paraglide/messages';
	import * as Dialog from '$lib/components/ui/dialog/index.js';
	import { Button } from '$lib/components/ui/button/index.js';
	import { Textarea } from '$lib/components/ui/textarea/index.js';
	import DialogHeading from '$lib/components/dialog-heading.svelte';
	import { MessageSquareReply } from '@lucide/svelte';
	import { REVIEW_INPUT_LIMITS, type ReviewResponse } from '@pikslots/shared';

	let {
		open = $bindable(),
		review,
		saving,
		onSave
	}: {
		open: boolean;
		review: ReviewResponse | null;
		saving: boolean;
		/** An empty reply removes it. */
		onSave: (reply: string) => void;
	} = $props();

	let reply = $state('');

	$effect(() => {
		if (open) reply = review?.reply ?? '';
	});

	const trimmed = $derived(reply.trim());
</script>

<Dialog.Root bind:open>
	<Dialog.Content class="gap-0 p-0 sm:max-w-md">
		<DialogHeading
			icon={MessageSquareReply}
			title={m.reviews_reply_title({ name: review?.customerName ?? '' })}
			description={m.reviews_reply_description()}
		/>
		<div class="flex flex-col gap-2 px-5 py-4">
			{#if review?.comment}
				<p class="border-l-2 pl-3 text-xs text-muted-foreground">{review.comment}</p>
			{/if}
			<Textarea
				bind:value={reply}
				rows={5}
				maxlength={REVIEW_INPUT_LIMITS.replyMaxLength}
				placeholder={m.reviews_reply_placeholder()}
				aria-label={m.reviews_your_reply()}
			/>
			<span class="self-end text-xs text-muted-foreground">
				{reply.length}/{REVIEW_INPUT_LIMITS.replyMaxLength}
			</span>
		</div>
		<Dialog.Footer class="flex justify-between gap-2 border-t px-5 py-4">
			{#if review?.reply}
				<Button
					variant="ghost"
					size="sm"
					class="mr-auto text-destructive"
					disabled={saving}
					onclick={() => onSave('')}
				>
					{m.reviews_reply_remove()}
				</Button>
			{/if}
			<Button variant="outline" size="sm" disabled={saving} onclick={() => (open = false)}>
				{m.common_cancel()}
			</Button>
			<Button
				size="sm"
				disabled={saving || !trimmed || trimmed === review?.reply}
				onclick={() => onSave(trimmed)}
			>
				{saving ? m.common_saving() : m.reviews_reply_save()}
			</Button>
		</Dialog.Footer>
	</Dialog.Content>
</Dialog.Root>
