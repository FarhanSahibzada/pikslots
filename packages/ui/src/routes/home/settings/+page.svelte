<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { authStore } from '$stores/auth.svelte';
	import { routeRolesGuard } from '$utils/routes.roles.guard';

	const privilegedRoles = ['Platform Owner', 'Business Owner', 'Admin'];

	$effect(() => {
		const role = authStore.getPayloadData()?.role ?? null;
		if (
			!routeRolesGuard(['Platform Owner', 'Business Owner', 'Admin', 'Enhanced', 'Standard'], role)
		)
			return;
		// Standard and Enhanced can't open Brand details, so they start on their own profile
		goto(
			resolve(
				privilegedRoles.includes(role ?? '')
					? '/home/settings/brand/brand-details'
					: '/home/settings/profile'
			)
		);
	});
</script>
