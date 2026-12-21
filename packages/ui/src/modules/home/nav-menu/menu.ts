import NotificationIcon from '@tabler/icons-svelte/icons/notification';
import SearchIcon from '@tabler/icons-svelte/icons/search';
import SettingsIcon from '@tabler/icons-svelte/icons/settings';
import Briefcase from '@tabler/icons-svelte/icons/briefcase';
import UserHeart from '@tabler/icons-svelte/icons/user-heart';
import Cash from '@tabler/icons-svelte/icons/cash';
import Puzzle from '@tabler/icons-svelte/icons/puzzle';
import { IconCalendarCheck, IconChevronRight, IconHome } from '@tabler/icons-svelte';
import type { Icon } from '@tabler/icons-svelte';
import { settingsStore } from '$stores/settings.svelte.js';
import { searchStore } from '$stores/search.svelte.js';
import { notificationsStore } from '$stores/notifications.svelte';
import { resolve } from '$app/paths';
import type { ResolvedPathname } from '$app/types';
import type { UserRole } from '@pikslots/shared';
import { customerAccess, privilegedRoles } from './search-pages';
import { m } from '$lib/paraglide/messages';

// Labels are getters so they are translated when read, not when this module is imported

export const navPrimary: {
	name: string;
	url: ResolvedPathname;
	icon: Icon;
	roles?: UserRole[];
}[] = [
	{
		get name() {
			return m.nav_home();
		},
		url: resolve('/home'),
		icon: IconHome
	},
	{
		get name() {
			return m.nav_bookings();
		},
		url: resolve('/home/bookings'),
		icon: IconCalendarCheck
	},
	{
		get name() {
			return m.nav_services();
		},
		url: resolve('/home/services'),
		icon: Briefcase
	},
	{
		get name() {
			return m.nav_customers();
		},
		url: resolve('/home/customers'),
		icon: UserHeart,
		roles: customerAccess
	},
	{
		get name() {
			return m.nav_payments();
		},
		url: resolve('/home/payments'),
		icon: Cash,
		roles: privilegedRoles
	},
	{
		get name() {
			return m.nav_integrations();
		},
		url: resolve('/home/integrations'),
		icon: Puzzle,
		roles: privilegedRoles
	}
];

export const navSecondary: {
	title: string;
	url: ResolvedPathname | '#';
	icon: Icon;
	onclick?: () => void;
	shortcut?: boolean;
	badge?: () => number;
	// Shown at the end of the row, e.g. to hint that the item opens a side panel
	trailingIcon?: Icon;
	// When set, the trailing icon only shows while this returns true
	showTrailingIcon?: () => boolean;
}[] = [
	{
		get title() {
			return m.nav_settings();
		},
		// /home/settings sends each role to the first settings page it can open
		url: resolve('/home/settings'),
		icon: SettingsIcon,
		onclick: () => settingsStore.toggle(),
		trailingIcon: IconChevronRight,
		showTrailingIcon: () => settingsStore.open
	},
	{
		get title() {
			return m.nav_notifications();
		},
		url: resolve('/home/notifications'),
		icon: NotificationIcon,
		badge: () => notificationsStore.unreadCount
	},
	{
		get title() {
			return m.nav_search();
		},
		url: '#',
		icon: SearchIcon,
		onclick: () => searchStore.openSearch(),
		shortcut: true
	}
];
