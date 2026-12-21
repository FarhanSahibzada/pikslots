<script>
	import YourNotifications from '../../../../../modules/settings/notifications/your-notifications/your-notifications.svelte';
	import { authStore } from '$stores/auth.svelte';
	import { routeRolesGuard } from '$utils/routes.roles.guard';

	let currentUserData = $derived(authStore.getPayloadData() ?? null);
</script>

{#if routeRolesGuard(['Platform Owner', 'Business Owner', 'Admin', 'Enhanced', 'Standard'], currentUserData?.role ?? null)}
	<YourNotifications />
{/if}
