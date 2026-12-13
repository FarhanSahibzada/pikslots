<script lang="ts">
	import { m } from '$lib/paraglide/messages';
	import { Button } from '$lib/components/ui/button/index.js';
	import Check from '@tabler/icons-svelte/icons/check';

	let twoFactorEnabled = $state(true);
</script>

<div class="flex flex-col">
	<!-- Page header -->
	<div class="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-4 sm:px-6">
		<h1 class="text-base font-semibold">{m.security_title()}</h1>
	</div>

	<div class="flex w-full max-w-3xl flex-col gap-4 px-4 py-4 sm:px-6">
		<!-- Two-factor authentication -->
		<div class="flex flex-col gap-3">
			<div class="flex flex-col gap-0.5">
				<span class="text-xs font-semibold">{m.security_2fa()}</span>
				<span class="text-xs text-muted-foreground">
					{m.security_2fa_description()}
				</span>
			</div>

			<Button
				variant="outline"
				class="w-fit gap-1.5 rounded-full text-xs {twoFactorEnabled ? 'text-muted-foreground' : ''}"
				onclick={() => (twoFactorEnabled = !twoFactorEnabled)}
			>
				{#if twoFactorEnabled}
					<Check size={14} />
					{m.security_enabled()}
				{:else}
					{m.security_enable()}
				{/if}
			</Button>
		</div>
	</div>
</div>
