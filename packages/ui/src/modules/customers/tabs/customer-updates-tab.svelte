<script lang="ts">
	import { m } from '$lib/paraglide/messages';
	import type { FullCustomerModel } from '../../api/customer/models/customer-model';

	let { customer: _ }: { customer: FullCustomerModel } = $props();
</script>

<p class="text-sm text-muted-foreground">{m.customers_no_updates()}</p>
