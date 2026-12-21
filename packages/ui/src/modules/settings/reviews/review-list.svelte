<script lang="ts">
	import { m } from '$lib/paraglide/messages';
	import { Button } from '$lib/components/ui/button/index.js';
	import { Badge } from '$lib/components/ui/badge/index.js';
	import { Skeleton } from '$lib/components/ui/skeleton/index.js';
	import StarRating from '$lib/components/star-rating.svelte';
	import { createInfiniteQuery, createMutation, useQueryClient } from '@tanstack/svelte-query';
	import { formatIsoInTimezone } from '@pikslots/datetime';
	import type { ReviewResponse, ReviewStatus } from '@pikslots/shared';
	import { toast } from 'svelte-sonner';
	import {
		businessReviewsKey,
		businessReviewsQueryOptions,
		replyToReviewMutationOptions,
		updateReviewStatusMutationOptions
	} from '../../api/review/business.reviews';
	import ReviewReplyDialog from './review-reply-dialog.svelte';

	let {
		businessId,
		timeZone,
		status
	}: {
		businessId: string;
		timeZone: string;
		/** Undefined lists every review. */
		status?: ReviewStatus;
	} = $props();

	const queryClient = useQueryClient();
	const reviewsQuery = createInfiniteQuery(() => businessReviewsQueryOptions(businessId, status));
	const reviews = $derived(reviewsQuery.data?.pages.flatMap((page) => page.reviews) ?? []);

	const refresh = () => queryClient.invalidateQueries({ queryKey: businessReviewsKey(businessId) });

	const statusMutation = createMutation(() => ({
		...updateReviewStatusMutationOptions(),
		onSuccess: (review) => {
			toast.success(
				review.status === 'published' ? m.reviews_published_toast() : m.reviews_hidden_toast()
			);
			void refresh();
		},
		onError: (error) => {
			toast.error(error.response?.data?.message ?? m.reviews_update_failed());
		}
	}));

	let replyOpen = $state(false);
	let replyingTo = $state<ReviewResponse | null>(null);

	const replyMutation = createMutation(() => ({
		...replyToReviewMutationOptions(),
		onSuccess: (review) => {
			toast.success(review.reply ? m.reviews_reply_saved() : m.reviews_reply_removed());
			replyOpen = false;
			void refresh();
		},
		onError: (error) => {
			toast.error(error.response?.data?.message ?? m.common_save_failed());
		}
	}));

	function openReply(review: ReviewResponse) {
		replyingTo = review;
		replyOpen = true;
	}

	const statusLabel: Record<ReviewStatus, () => string> = {
		pending: () => m.reviews_status_pending(),
		published: () => m.reviews_status_published(),
		hidden: () => m.reviews_status_hidden()
	};

	const statusVariant = {
		pending: 'outline',
		published: 'secondary',
		hidden: 'outline'
	} as const;

	const busyWith = (review: ReviewResponse) =>
		statusMutation.isPending && statusMutation.variables?.reviewId === review.id;
</script>

{#if reviewsQuery.isPending}
	<div class="flex flex-col gap-3 py-4">
		{#each [1, 2, 3] as row (row)}
			<Skeleton class="h-24 w-full" />
		{/each}
	</div>
{:else if reviewsQuery.isError}
	<div class="flex flex-col items-center gap-2 py-16 text-center">
		<span class="text-xs text-muted-foreground">{m.reviews_load_failed()}</span>
		<Button variant="outline" size="sm" onclick={() => reviewsQuery.refetch()}>
			{m.reviews_retry()}
		</Button>
	</div>
{:else if reviews.length === 0}
	<p class="py-16 text-center text-xs text-muted-foreground">{m.reviews_filtered_empty()}</p>
{:else}
	<ul class="flex flex-col divide-y">
		{#each reviews as review (review.id)}
			<li class="flex flex-col gap-2 py-4">
				<div class="flex flex-wrap items-start justify-between gap-2">
					<div class="flex flex-col gap-1">
						<div class="flex items-center gap-2">
							<StarRating
								rating={review.rating}
								label={m.reviews_rating_label({ rating: review.rating })}
							/>
							<Badge variant={statusVariant[review.status]} class="text-xs">
								{statusLabel[review.status]()}
							</Badge>
						</div>
						<span class="text-xs font-medium">{review.customerName}</span>
						<span class="text-xs text-muted-foreground">
							{review.serviceTitle} · {formatIsoInTimezone(review.bookingStartTime, timeZone)}
						</span>
					</div>
					<div class="flex items-center gap-2">
						{#if review.status !== 'published'}
							<Button
								size="sm"
								variant="outline"
								disabled={busyWith(review)}
								onclick={() => statusMutation.mutate({ reviewId: review.id, status: 'published' })}
							>
								{m.reviews_publish()}
							</Button>
						{/if}
						{#if review.status !== 'hidden'}
							<Button
								size="sm"
								variant="ghost"
								disabled={busyWith(review)}
								onclick={() => statusMutation.mutate({ reviewId: review.id, status: 'hidden' })}
							>
								{m.reviews_hide()}
							</Button>
						{/if}
						<Button size="sm" variant="ghost" onclick={() => openReply(review)}>
							{review.reply ? m.reviews_edit_reply() : m.reviews_reply()}
						</Button>
					</div>
				</div>
				{#if review.comment}
					<p class="text-sm whitespace-pre-line">{review.comment}</p>
				{:else}
					<p class="text-xs text-muted-foreground italic">{m.reviews_no_comment()}</p>
				{/if}
				{#if review.reply}
					<div class="flex flex-col gap-0.5 border-l-2 bg-muted/40 px-3 py-2">
						<span class="text-xs font-medium">{m.reviews_your_reply()}</span>
						<p class="text-xs whitespace-pre-line text-muted-foreground">{review.reply}</p>
					</div>
				{/if}
			</li>
		{/each}
	</ul>
	{#if reviewsQuery.hasNextPage}
		<Button
			variant="outline"
			size="sm"
			class="self-center"
			disabled={reviewsQuery.isFetchingNextPage}
			onclick={() => reviewsQuery.fetchNextPage()}
		>
			{reviewsQuery.isFetchingNextPage ? m.common_loading() : m.reviews_load_more()}
		</Button>
	{/if}
{/if}

<ReviewReplyDialog
	bind:open={replyOpen}
	review={replyingTo}
	saving={replyMutation.isPending}
	onSave={(reply) => replyingTo && replyMutation.mutate({ reviewId: replyingTo.id, reply })}
/>
