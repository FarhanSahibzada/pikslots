<script lang="ts">
	import { browser } from '$app/environment';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { getBusinessSlugFromHost, isAppHost } from '$utils/tenant-host';
	import ReviewPage from '../../modules/public-booking/review/review-page.svelte';

	const host = browser ? window.location.hostname : '';
	const businessSlug = $derived(getBusinessSlugFromHost(host));
	const appHost = $derived(isAppHost(host));

	// Review links only exist on a business's own booking host.
	$effect(() => {
		if (browser && appHost) goto(resolve('/home'));
		else if (browser && !businessSlug) goto(resolve('/'));
	});
</script>

{#if businessSlug}
	<ReviewPage
		slug={businessSlug}
		token={page.url.searchParams.get('token') ?? ''}
		initialRating={Number(page.url.searchParams.get('rating')) || 0}
	/>
{/if}
