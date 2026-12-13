<script lang="ts">
	import { m } from '$lib/paraglide/messages';
	import PikslotEmpty from '$lib/components/pikslot-empty.svelte';
	import Puzzle from '@tabler/icons-svelte/icons/puzzle';
</script>

<PikslotEmpty
	icon={Puzzle}
	title={m.integrations_empty_title()}
	description={m.integrations_empty_description()}
	buttonLabel={m.integrations_browse()}
/>
