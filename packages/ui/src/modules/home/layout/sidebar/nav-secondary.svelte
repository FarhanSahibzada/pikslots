<script lang="ts">
	import * as Sidebar from '$lib/components/ui/sidebar/index.js';
	import { Badge } from '$lib/components/ui/badge/index.js';
	import type { WithoutChildren } from '$lib/utils.js';
	import type { ComponentProps, Snippet } from 'svelte';
	import type { Icon } from '@tabler/icons-svelte';
	import type { ResolvedPathname } from '$app/types';
	import { page } from '$app/stores';
	import { browser } from '$app/environment';
	import { fly } from 'svelte/transition';
	import { cubicOut } from 'svelte/easing';
	import { m } from '$lib/paraglide/messages';

	let {
		items,
		children,
		...restProps
	}: {
		items: {
			title: string;
			url: ResolvedPathname | '#';
			icon: Icon;
			onclick?: () => void;
			shortcut?: boolean;
			badge?: () => number;
			trailingIcon?: Icon;
			showTrailingIcon?: () => boolean;
		}[];
		// Extra rows rendered after the items, inside the same menu
		children?: Snippet;
	} & WithoutChildren<ComponentProps<typeof Sidebar.Group>> = $props();

	const isMac = $derived(browser && /Mac|iPhone|iPad|iPod/.test(navigator.platform));

	function isActive(url: string): boolean {
		return $page.url.pathname === url || $page.url.pathname.startsWith(url + '/');
	}
</script>

<Sidebar.Group {...restProps}>
	<Sidebar.GroupContent>
		<Sidebar.Menu>
			{#each items as item, index (index)}
				<Sidebar.MenuItem>
					<Sidebar.MenuButton isActive={isActive(item.url)}>
						{#snippet child({ props })}
							{#if item.url !== '#'}
								<a href={item.url} {...props} onclick={item.onclick}>
									<item.icon />
									<span>{item.title}</span>
									{#if item.badge && item.badge() > 0}
										<Badge
											aria-label={m.nav_unread_notifications({ count: item.badge() })}
											class="ml-auto h-5 min-w-5 justify-center rounded-full bg-red-600 px-1.5 text-[10px] font-semibold text-white"
										>
											{item.badge()}
										</Badge>
									{/if}
									{#if item.shortcut}
										<span class="ml-auto text-xs text-muted-foreground"
											>{isMac ? '⌘K' : 'Ctrl K'}</span
										>
									{/if}
									{#if item.trailingIcon && (item.showTrailingIcon?.() ?? true)}
										<span
											class="ml-auto flex text-muted-foreground"
											aria-hidden="true"
											transition:fly={{ x: -6, duration: 200, easing: cubicOut }}
										>
											<item.trailingIcon class="size-4" />
										</span>
									{/if}
								</a>
							{:else}
								<button type="button" {...props} onclick={item.onclick}>
									<item.icon />
									<span>{item.title}</span>
									{#if item.badge && item.badge() > 0}
										<Badge
											aria-label={m.nav_unread_notifications({ count: item.badge() })}
											class="ml-auto h-5 min-w-5 justify-center rounded-full bg-red-600 px-1.5 text-[10px] font-semibold text-white"
										>
											{item.badge()}
										</Badge>
									{/if}
									{#if item.shortcut}
										<span class="ml-auto text-xs text-muted-foreground"
											>{isMac ? '⌘K' : 'Ctrl K'}</span
										>
									{/if}
									{#if item.trailingIcon && (item.showTrailingIcon?.() ?? true)}
										<span
											class="ml-auto flex text-muted-foreground"
											aria-hidden="true"
											transition:fly={{ x: -6, duration: 200, easing: cubicOut }}
										>
											<item.trailingIcon class="size-4" />
										</span>
									{/if}
								</button>
							{/if}
						{/snippet}
					</Sidebar.MenuButton>
				</Sidebar.MenuItem>
			{/each}
			{@render children?.()}
		</Sidebar.Menu>
	</Sidebar.GroupContent>
</Sidebar.Group>
