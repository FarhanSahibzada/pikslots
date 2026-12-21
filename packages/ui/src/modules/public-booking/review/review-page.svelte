<script lang="ts">
	import { onDestroy } from 'svelte';
	import { resolve } from '$app/paths';
	import { m } from '$lib/paraglide/messages';
	import { Button } from '$lib/components/ui/button/index.js';
	import { Textarea } from '$lib/components/ui/textarea/index.js';
	import { intlLocale } from '$lib/i18n/locale';
	import { LoaderCircle } from '@lucide/svelte';
	import CircleCheck from '@tabler/icons-svelte/icons/circle-check';
	import ClockX from '@tabler/icons-svelte/icons/clock-x';
	import LinkOff from '@tabler/icons-svelte/icons/link-off';
	import { createMutation, createQuery } from '@tanstack/svelte-query';
	import {
		REVIEW_INPUT_LIMITS,
		REVIEW_LINK_EXPIRED_MESSAGE,
		type BaseErrorResponse,
		type ReviewStatus
	} from '@pikslots/shared';
	import type { AxiosError } from 'axios';
	import { getBookingPageDetailsQueryOptions } from '../../api/public-booking-page/get.booking.page.details.by.business.query';
	import {
		reviewLinkQueryOptions,
		submitReviewMutationOptions
	} from '../../api/review/public.reviews';
	import BookingPageWrapper from '../booking-theme-wrapper.svelte';
	import { resetBookingLanguage, useBookingLanguage } from '../utils/booking-locale';
	import StarPicker from './star-picker.svelte';

	let { slug, token, initialRating }: { slug: string; token: string; initialRating: number } =
		$props();

	// The booking page's theme and language, so the form looks like the business.
	const pageQuery = createQuery(() => getBookingPageDetailsQueryOptions(slug));
	const business = $derived(pageQuery.data?.business);
	let bookingLocale = $state<string | null>(null);
	$effect.pre(() => {
		if (business) bookingLocale = useBookingLanguage(business.bookingCustomization.language);
	});
	onDestroy(resetBookingLanguage);

	const linkQuery = createQuery(() => ({ ...reviewLinkQueryOptions(token), enabled: !!token }));
	const link = $derived(linkQuery.data);

	let rating = $state(0);
	let comment = $state('');
	let showRatingError = $state(false);
	let submittedStatus = $state<ReviewStatus | null>(null);
	let alreadyReviewed = $state(false);
	let linkError = $state<'expired' | 'invalid' | null>(null);

	$effect.pre(() => {
		if (initialRating >= 1 && initialRating <= 5 && rating === 0) rating = initialRating;
	});

	function errorKind(error: AxiosError<BaseErrorResponse>): 'expired' | 'invalid' {
		return error.response?.data?.message === REVIEW_LINK_EXPIRED_MESSAGE ? 'expired' : 'invalid';
	}

	const submit = createMutation(() => ({
		...submitReviewMutationOptions(token),
		onSuccess: (result) => {
			submittedStatus = result.status;
		},
		onError: (error) => {
			if (error.response?.status === 409) alreadyReviewed = true;
			else if (error.response?.status === 410) linkError = errorKind(error);
		}
	}));

	type View = 'loading' | 'form' | 'thanks' | 'already' | 'expired' | 'invalid';
	const view = $derived<View>(
		!token
			? 'invalid'
			: submittedStatus
				? 'thanks'
				: linkError
					? linkError
					: alreadyReviewed || link?.alreadyReviewed
						? 'already'
						: linkQuery.isError
							? errorKind(linkQuery.error)
							: link
								? 'form'
								: 'loading'
	);

	const bookingDate = $derived(
		link
			? new Intl.DateTimeFormat(intlLocale(), {
					day: 'numeric',
					month: 'long',
					year: 'numeric',
					timeZone: link.timeZone || undefined
				}).format(new Date(link.bookingStartTime))
			: ''
	);

	function handleSubmit(event: SubmitEvent) {
		event.preventDefault();
		if (rating < 1) {
			showRatingError = true;
			return;
		}
		submit.mutate({ rating, comment: comment.trim() });
	}
</script>

{#snippet content()}
	<div class="mx-auto flex min-h-screen max-w-lg flex-col justify-center px-4 py-10">
		{#if view === 'loading'}
			<div class="flex justify-center">
				<LoaderCircle class="h-8 w-8 animate-spin text-muted-foreground" />
			</div>
		{:else if view === 'form' && link}
			<form class="flex flex-col gap-6 border bg-card p-6 shadow-sm" onsubmit={handleSubmit}>
				<div class="flex flex-col gap-1">
					<span class="text-sm text-muted-foreground">{link.businessName}</span>
					<h1 class="text-2xl font-bold">{m.review_page_title()}</h1>
					{#if link.customerFirstName}
						<p class="text-sm">{m.review_page_greeting({ name: link.customerFirstName })}</p>
					{/if}
					<p class="text-sm text-muted-foreground">
						{m.review_page_booking({ service: link.serviceTitle, date: bookingDate })}
					</p>
				</div>

				<div class="flex flex-col gap-2">
					<span class="text-sm font-medium">{m.review_page_rating()}</span>
					<StarPicker bind:value={rating} disabled={submit.isPending} />
					{#if showRatingError && rating < 1}
						<p class="text-sm text-destructive" role="alert">{m.review_page_rating_required()}</p>
					{/if}
				</div>

				<div class="flex flex-col gap-2">
					<label for="review-comment" class="text-sm font-medium">{m.review_page_comment()}</label>
					<Textarea
						id="review-comment"
						bind:value={comment}
						rows={5}
						maxlength={REVIEW_INPUT_LIMITS.commentMaxLength}
						placeholder={m.review_page_comment_placeholder()}
						disabled={submit.isPending}
					/>
				</div>

				{#if submit.isError && !alreadyReviewed && !linkError}
					<p class="text-sm text-destructive" role="alert">{m.review_page_submit_failed()}</p>
				{/if}

				<Button type="submit" disabled={submit.isPending}>
					{submit.isPending ? m.common_loading() : m.review_page_submit()}
				</Button>
			</form>
		{:else}
			{@const message = {
				thanks: {
					icon: CircleCheck,
					title: m.review_page_thanks_title(),
					description:
						submittedStatus === 'published'
							? m.review_page_thanks_published()
							: m.review_page_thanks_pending()
				},
				already: {
					icon: CircleCheck,
					title: m.review_page_already_title(),
					description: m.review_page_already_description()
				},
				expired: {
					icon: ClockX,
					title: m.review_page_expired_title(),
					description: m.review_page_expired_description()
				},
				invalid: {
					icon: LinkOff,
					title: m.review_page_invalid_title(),
					description: m.review_page_invalid_description()
				}
			}[view as 'thanks' | 'already' | 'expired' | 'invalid']}
			<div class="flex flex-col items-center gap-3 border bg-card p-8 text-center shadow-sm">
				<message.icon size={40} class="text-primary" />
				<h1 class="text-xl font-bold">{message.title}</h1>
				<p class="text-sm text-muted-foreground">{message.description}</p>
				<Button href={resolve('/')} variant="outline" class="mt-2">{m.review_page_back()}</Button>
			</div>
		{/if}
	</div>
{/snippet}

{#if business && bookingLocale}
	{#key bookingLocale}
		<BookingPageWrapper {business}>
			{@render content()}
		</BookingPageWrapper>
	{/key}
{:else if pageQuery.isError}
	{@render content()}
{:else}
	<div class="flex min-h-screen items-center justify-center">
		<LoaderCircle class="h-8 w-8 animate-spin text-muted-foreground" />
	</div>
{/if}
