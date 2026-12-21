<script lang="ts">
	import { m } from '$lib/paraglide/messages';
	import { Button } from '$lib/components/ui/button/index.js';
	import StarRating from '$lib/components/star-rating.svelte';
	import { intlLocale } from '$lib/i18n/locale';
	import { createInfiniteQuery } from '@tanstack/svelte-query';
	import { publishedReviewsQueryOptions } from '../../api/review/public.reviews';
	import WriteReviewDialog from '../dialogs/write-review-dialog.svelte';

	let {
		businessSlug,
		businessName,
		timeZone
	}: { businessSlug: string; businessName: string; timeZone: string } = $props();

	const reviewsQuery = createInfiniteQuery(() => publishedReviewsQueryOptions(businessSlug));
	const firstPage = $derived(reviewsQuery.data?.pages[0]);
	const reviews = $derived(reviewsQuery.data?.pages.flatMap((page) => page.reviews) ?? []);

	let writeOpen = $state(false);

	function monthYear(iso: string): string {
		return new Intl.DateTimeFormat(intlLocale(), {
			month: 'long',
			year: 'numeric',
			timeZone: timeZone || undefined
		}).format(new Date(iso));
	}
</script>

<div class="flex flex-col gap-4">
	<h2 class="text-lg font-bold">{m.public_reviews()}</h2>

	{#if firstPage && firstPage.count > 0}
		<div class="flex flex-wrap items-center justify-between gap-4 border-t pt-4">
			<div class="flex items-center gap-3">
				<span class="text-3xl font-bold">{firstPage.averageRating?.toFixed(1)}</span>
				<div class="flex flex-col gap-0.5">
					<StarRating
						rating={firstPage.averageRating ?? 0}
						size={16}
						label={m.review_page_star({ count: firstPage.averageRating?.toFixed(1) ?? '0' })}
					/>
					<span class="text-sm text-muted-foreground">
						{m.public_reviews_count({ count: firstPage.count })}
					</span>
				</div>
			</div>
			<Button variant="outline" class="shrink-0" onclick={() => (writeOpen = true)}>
				{m.public_write_review()}
			</Button>
		</div>

		<ul class="flex flex-col divide-y">
			{#each reviews as review (review.id)}
				<li class="flex flex-col gap-2 py-4">
					<div class="flex flex-wrap items-center justify-between gap-2">
						<span class="text-sm font-semibold">{review.customerName}</span>
						<span class="text-xs text-muted-foreground">{monthYear(review.createdAt)}</span>
					</div>
					<div class="flex flex-wrap items-center gap-2">
						<StarRating
							rating={review.rating}
							label={m.review_page_star({ count: review.rating })}
						/>
						<span class="text-xs text-muted-foreground">{review.serviceTitle}</span>
					</div>
					{#if review.comment}
						<p class="text-sm whitespace-pre-line">{review.comment}</p>
					{/if}
					{#if review.reply}
						<div class="flex flex-col gap-1 border-l-2 bg-muted/40 px-3 py-2">
							<span class="text-xs font-semibold">
								{m.public_reviews_reply_from({ business: businessName })}
							</span>
							<p class="text-sm whitespace-pre-line text-muted-foreground">{review.reply}</p>
						</div>
					{/if}
				</li>
			{/each}
		</ul>

		{#if reviewsQuery.hasNextPage}
			<Button
				variant="outline"
				class="self-center"
				disabled={reviewsQuery.isFetchingNextPage}
				onclick={() => reviewsQuery.fetchNextPage()}
			>
				{reviewsQuery.isFetchingNextPage ? m.common_loading() : m.public_reviews_load_more()}
			</Button>
		{/if}
	{:else}
		<div class="flex flex-wrap items-center justify-between gap-4 border-t pt-4">
			<p class="text-sm text-muted-foreground">
				{m.public_reviews_empty()}
			</p>
			<Button variant="outline" class="shrink-0" onclick={() => (writeOpen = true)}>
				{m.public_write_review()}
			</Button>
		</div>
	{/if}
</div>

<WriteReviewDialog bind:open={writeOpen} {businessSlug} />
