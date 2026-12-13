<script lang="ts">
	import { m } from '$lib/paraglide/messages';
	import FieldGroup from '$lib/components/ui/field/field-group.svelte';
	import Field from '$lib/components/ui/field/field.svelte';
	import FieldLabel from '$lib/components/ui/field/field-label.svelte';
	import { Separator } from '$lib/components/ui/separator/index.js';
</script>

<div class="flex flex-col">
	<h2 class="mb-1 text-sm font-semibold text-muted-foreground">{m.login_security()}</h2>
	<p class="pb-4 text-xs text-muted-foreground">
		{m.login_security_hint()}
	</p>
	<Separator class="mb-4" />
	<FieldGroup>
		<Field>
			<div class="flex items-center gap-2">
				<FieldLabel class="shrink-0">{m.customers_field_email()}</FieldLabel>
				<span class="flex-1 text-center text-sm text-muted-foreground">user@example.com</span>
			</div>
		</Field>
		<Separator />
		<Field>
			<div class="flex items-center gap-2">
				<FieldLabel class="shrink-0">{m.login_security_permission()}</FieldLabel>
				<span class="-ml-32 flex-1 text-center text-sm text-muted-foreground">{m.role_admin()}</span
				>
			</div>
		</Field>
	</FieldGroup>
</div>
