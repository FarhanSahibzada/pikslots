<script>
	import Bookings from '../../../modules/bookings/bookings.svelte';
	import { authStore } from '$stores/auth.svelte';
	import { routeRolesGuard } from '$utils/routes.roles.guard';

	let currentUserData = $derived(authStore.getPayloadData() ?? null);
</script>

{#if routeRolesGuard(['Platform Owner', 'Business Owner', 'Admin', 'Enhanced', 'Standard'], currentUserData?.role ?? null)}
	<Bookings></Bookings>
{/if}
