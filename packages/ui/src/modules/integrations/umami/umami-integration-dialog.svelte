<script lang="ts">
	import { m } from '$lib/paraglide/messages';
	import * as Dialog from '$lib/components/ui/dialog/index.js';
	import { Button } from '$lib/components/ui/button/index.js';
	import { ConfirmDialog } from '$lib/components/ui/confirm-dialog/index.js';
	import * as Tabs from '$lib/components/ui/tabs/index.js';
	import { createMutation } from '@tanstack/svelte-query';
	import type { AxiosError } from 'axios';
	import type { BaseErrorResponse } from '@pikslots/shared';
	import { toast } from 'svelte-sonner';
	import BookOpen from '@tabler/icons-svelte/icons/book';
	import ChartLine from '@tabler/icons-svelte/icons/chart-line';
	import Server from '@tabler/icons-svelte/icons/server';
	import ShieldCheck from '@tabler/icons-svelte/icons/shield-check';
	import Click from '@tabler/icons-svelte/icons/click';
	import CircleCheck from '@tabler/icons-svelte/icons/circle-check-filled';
	import ExternalLink from '@tabler/icons-svelte/icons/external-link';
	import { businessStore } from '../../core/store/business.svelte';
	import { updateBusinessAnalytics } from '../../api/business/update.business.analytics.mutation';
	import type {
		BusinessUpdateAnalyticsInput,
		BusinessUpdateAnalyticsResult
	} from '../../api/business/models/business-model';
	import { bookingPageUrl } from '$utils/tenant-host';
	import UmamiLogo from './umami-logo.svelte';
	import UmamiIllustration from './umami-illustration.svelte';
	import UmamiConnectDialog from './umami-connect-dialog.svelte';
	import { UMAMI_DOCS } from './umami';

	let { open = $bindable(false) }: { open?: boolean } = $props();

	const business = $derived(businessStore.selectedBusiness);
	const umami = $derived(business?.analytics?.umami ?? { websiteId: '', scriptUrl: '' });
	const connected = $derived(umami.websiteId !== '');
	const bookingPage = $derived(business ? bookingPageUrl(business.slug) : '');

	let tab = $state<'about' | 'instructions'>('about');
	// Each time the dialog opens it starts on About.
	$effect(() => {
		if (open) tab = 'about';
	});
	let connectOpen = $state(false);
	let disconnectOpen = $state(false);

	const tracked = $derived([
		{ icon: ChartLine, text: m.integrations_umami_tracked_visits() },
		{ icon: Click, text: m.integrations_umami_tracked_funnel() },
		{ icon: CircleCheck, text: m.integrations_umami_tracked_bookings() },
		{ icon: ShieldCheck, text: m.integrations_umami_privacy() }
	]);

	const steps = $derived([
		{
			title: m.integrations_umami_step_add_title(),
			body: m.integrations_umami_step_add_body()
		},
		{
			title: m.integrations_umami_step_copy_title(),
			body: m.integrations_umami_step_copy_body()
		},
		{
			title: m.integrations_umami_step_connect_title(),
			body: m.integrations_umami_step_connect_body()
		},
		{
			title: m.integrations_umami_step_check_title(),
			body: m.integrations_umami_step_check_body()
		}
	]);

	const helpLinks = $derived([
		{ icon: BookOpen, label: m.integrations_umami_help_add(), href: UMAMI_DOCS.addWebsite },
		{ icon: ChartLine, label: m.integrations_umami_help_events(), href: UMAMI_DOCS.trackEvents },
		{ icon: Server, label: m.integrations_umami_help_self_host(), href: UMAMI_DOCS.selfHost },
		{ icon: ShieldCheck, label: m.integrations_umami_help_blockers(), href: UMAMI_DOCS.adBlockers }
	]);

	const disconnect = createMutation<
		BusinessUpdateAnalyticsResult,
		AxiosError<BaseErrorResponse>,
		BusinessUpdateAnalyticsInput
	>(() => ({
		mutationFn: updateBusinessAnalytics,
		onSuccess: (data) => {
			businessStore.setSelectedBusiness(data);
			disconnectOpen = false;
			toast.success(m.integrations_umami_removed());
		},
		onError: (error) => {
			toast.error(error.response?.data?.message ?? m.common_save_failed());
		}
	}));

	function handleDisconnect() {
		if (!business) return;
		disconnect.mutate({ id: business.id, umami: { websiteId: '', scriptUrl: '' } });
	}
</script>

<Dialog.Root bind:open>
	<Dialog.Content class="flex h-[min(40rem,90svh)] flex-col gap-0 overflow-hidden p-0 sm:max-w-4xl">
		<!-- Header -->
		<div class="flex items-center gap-4 border-b bg-muted/40 px-6 py-6 pr-12 sm:px-8">
			<div class="flex size-14 shrink-0 items-center justify-center border bg-background shadow-sm">
				<UmamiLogo class="size-8 text-foreground" />
			</div>
			<div class="flex min-w-0 flex-col gap-0.5">
				<div class="flex items-center gap-2">
					<Dialog.Title class="text-lg font-semibold">Umami</Dialog.Title>
					{#if connected}
						<span
							class="inline-flex items-center gap-1 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-400"
						>
							<span class="size-1.5 rounded-full bg-emerald-500"></span>
							{m.integrations_connected()}
						</span>
					{/if}
				</div>
				<Dialog.Description class="text-sm text-muted-foreground">
					{m.integrations_umami_tagline()}
				</Dialog.Description>
			</div>
		</div>

		<div
			class="no-scrollbar grid min-h-0 flex-1 grid-cols-1 overflow-y-auto md:grid-cols-[1fr_17rem] md:overflow-hidden"
		>
			<!-- Main -->
			<Tabs.Root
				bind:value={tab}
				class="no-scrollbar flex min-h-0 min-w-0 flex-col gap-5 px-6 py-6 sm:px-8 md:overflow-y-auto"
			>
				<!-- Same tabs as the team member page -->
				<Tabs.List
					variant="line"
					class="-mx-3 h-auto max-w-full shrink-0 justify-start rounded-none bg-transparent pb-0 *:flex-none"
				>
					<Tabs.Trigger
						value="about"
						class="cursor-pointer rounded-none px-3 text-muted-foreground"
					>
						{m.integrations_tab_about()}
					</Tabs.Trigger>
					<Tabs.Trigger
						value="instructions"
						class="cursor-pointer rounded-none px-3 text-muted-foreground"
					>
						{m.integrations_tab_instructions()}
					</Tabs.Trigger>
				</Tabs.List>

				<Tabs.Content value="about" class="mt-0 flex flex-col gap-5">
					<p class="text-sm leading-relaxed text-foreground/80">{m.integrations_umami_about()}</p>
					<UmamiIllustration siteName={business?.name ?? 'Pikslots'} />
					<div class="flex flex-col gap-3">
						<h3 class="text-sm font-semibold">{m.integrations_umami_tracked_title()}</h3>
						<ul class="grid gap-3 sm:grid-cols-2">
							{#each tracked as item (item.text)}
								<li class="flex gap-2.5 text-sm text-foreground/80">
									<item.icon size={18} class="mt-0.5 shrink-0 text-muted-foreground" />
									<span>{item.text}</span>
								</li>
							{/each}
						</ul>
					</div>
				</Tabs.Content>

				<Tabs.Content value="instructions" class="mt-0">
					<ol class="flex flex-col gap-5">
						{#each steps as step, index (step.title)}
							<li class="flex gap-4">
								<span
									class="flex size-7 shrink-0 items-center justify-center bg-foreground text-xs font-semibold text-background"
								>
									{index + 1}
								</span>
								<div class="flex min-w-0 flex-col gap-1 pt-0.5">
									<span class="text-sm font-medium">{step.title}</span>
									<span class="text-sm leading-relaxed text-muted-foreground">{step.body}</span>
									{#if index === 0 && bookingPage}
										<code
											class="mt-1 w-fit border bg-muted/60 px-2 py-1 font-mono text-xs break-all"
										>
											{bookingPage}
										</code>
									{/if}
								</div>
							</li>
						{/each}
					</ol>
				</Tabs.Content>
			</Tabs.Root>

			<!-- Side -->
			<aside
				class="no-scrollbar flex min-h-0 flex-col gap-6 border-t px-6 py-6 md:overflow-y-auto md:border-t-0 md:border-l"
			>
				{#if connected}
					<div class="flex flex-col gap-3">
						<div class="flex flex-col gap-1 border bg-muted/30 p-3">
							<span class="text-[11px] font-medium text-muted-foreground">
								{m.integrations_umami_website_id()}
							</span>
							<span class="font-mono text-xs break-all">{umami.websiteId}</span>
							<span class="mt-1 text-[11px] text-muted-foreground">
								{umami.scriptUrl
									? m.integrations_umami_self_hosted_at({ host: new URL(umami.scriptUrl).host })
									: m.integrations_umami_on_cloud()}
							</span>
						</div>
						<Button class="h-10" onclick={() => (connectOpen = true)}>
							{m.integrations_umami_change()}
						</Button>
						<Button
							variant="ghost"
							class="h-9 text-destructive hover:text-destructive"
							onclick={() => (disconnectOpen = true)}
						>
							{m.integrations_disconnect()}
						</Button>
					</div>
				{:else}
					<Button class="h-10" disabled={!business} onclick={() => (connectOpen = true)}>
						{m.integrations_connect()}
					</Button>
				{/if}

				<div class="flex flex-col gap-3">
					<span class="text-sm font-semibold">{m.integrations_help_title()}</span>
					<!-- eslint-disable svelte/no-navigation-without-resolve -- links to Umami's own documentation -->
					<ul class="flex flex-col gap-2.5">
						{#each helpLinks as link (link.href)}
							<li>
								<a
									href={link.href}
									target="_blank"
									rel="noopener noreferrer"
									class="group flex items-center gap-2 text-sm text-foreground/80 hover:text-foreground"
								>
									<link.icon size={16} class="shrink-0 text-muted-foreground" />
									<span class="underline-offset-2 group-hover:underline">{link.label}</span>
									<ExternalLink
										size={12}
										class="text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100"
									/>
								</a>
							</li>
						{/each}
					</ul>
					<!-- eslint-enable svelte/no-navigation-without-resolve -->
				</div>
			</aside>
		</div>
	</Dialog.Content>
</Dialog.Root>

<UmamiConnectDialog bind:open={connectOpen} />

<ConfirmDialog
	bind:open={disconnectOpen}
	title={m.integrations_umami_disconnect_title()}
	description={m.integrations_umami_disconnect_description()}
	confirmLabel={m.integrations_disconnect()}
	loading={disconnect.isPending}
	onConfirm={handleDisconnect}
/>
