<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/stores';
	import NotificationDetail from '../../../../modules/notifications/notification-detail.svelte';
	import { authStore } from '$stores/auth.svelte';
	import { routeRolesGuard } from '$utils/routes.roles.guard';

	let currentUserData = $derived(authStore.getPayloadData() ?? null);
</script>

{#if routeRolesGuard(['Platform Owner', 'Business Owner', 'Admin', 'Enhanced', 'Standard'], currentUserData?.role ?? null)}
	<NotificationDetail
		notificationId={$page.params.notificationId ?? ''}
		onBack={() => goto(resolve('/home/notifications'))}
	/>
{/if}
