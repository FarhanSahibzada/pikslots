<script lang="ts">
	import { m } from '$lib/paraglide/messages';
	import { Button } from '$lib/components/ui/button/index.js';
	import { Separator } from '$lib/components/ui/separator/index.js';
	import TrashIcon from '@lucide/svelte/icons/trash';
</script>

<div class="flex flex-col">
	<h2 class="mb-1 text-sm font-semibold text-muted-foreground">{m.account_manage_title()}</h2>
	<p class="pb-2 text-xs text-muted-foreground">{m.account_manage_hint()}</p>
	<Separator class="mb-4" />
	<div class="flex flex-col gap-3">
		<div>
			<h3 class="text-sm font-medium">{m.account_delete_title()}</h3>
			<p class="text-xs text-muted-foreground">
				{m.account_delete_hint()}
			</p>
		</div>
		<div>
			<Button variant="destructive" size="sm">
				<TrashIcon size={14} />
				{m.account_delete()}
			</Button>
		</div>
	</div>
</div>
