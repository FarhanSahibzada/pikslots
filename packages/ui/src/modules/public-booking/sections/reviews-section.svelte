<script lang="ts">
	import { m } from '$lib/paraglide/messages';
	import { Button } from '$lib/components/ui/button/index.js';
</script>

<div class="flex flex-col gap-4">
	<h2 class="text-lg font-bold">{m.public_reviews()}</h2>

	<div class="flex flex-wrap items-center justify-between gap-4 border-t pt-4">
		<p class="text-sm text-muted-foreground">
			{m.public_reviews_empty()}
		</p>
		<Button variant="outline" disabled class="shrink-0">{m.public_write_review()}</Button>
	</div>
</div>
